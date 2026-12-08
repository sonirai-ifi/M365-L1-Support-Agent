
const { warn } = require("../logging/logger");

function isRetriable(error) {
  const status = error?.statusCode || error?.code;
  return status === 429 || status === 503 || status === 504;
}

// Retry read operations only.
// Do not blindly retry writes because the first request may have succeeded.
async function withRetry(action, operationName) {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await action();
    } catch (error) {
      if (!isRetriable(error) || attempt === maxAttempts) {
        throw error;
      }

      const delayMs = attempt * 500;
      warn("graph-retry", { operationName, attempt, delayMs });

      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

async function getUsers(client) {
  const response = await withRetry(
    () =>
      client
        .api("/users")
        .select("id,displayName,userPrincipalName,mail,department,jobTitle,officeLocation,accountEnabled,assignedLicenses")
        .top(50)
        .get(),
    "getUsers"
  );

  return response.value || [];
}

async function checkMailNickname(client, mailNickname) {
  const safeNickname = String(mailNickname).replace(/'/g, "''");

  const response = await withRetry(
    () =>
      client
        .api("/users")
        .filter(`mailNickname eq '${safeNickname}'`)
        .select("id,mailNickname,userPrincipalName")
        .top(1)
        .get(),
    "checkMailNickname"
  );

  return (response.value || [])[0] || null;
}

async function getGroups(client) {
  const response = await withRetry(
    () =>
      client
        .api("/groups")
        .select("id,displayName,groupTypes,securityEnabled,mailEnabled,membershipRule")
        .top(100)
        .get(),
    "getGroups"
  );

  return response.value || [];
}

async function getLicenses(client) {
  const response = await withRetry(
    () =>
      client
        .api("/subscribedSkus")
        .select("skuId,skuPartNumber,consumedUnits,prepaidUnits")
        .get(),
    "getLicenses"
  );

  return response.value || [];
}

async function getUserById(client, userId) {
  return withRetry(
    () =>
      client
        .api(`/users/${encodeURIComponent(userId)}`)
        .select("id,displayName,userPrincipalName,mail")
        .get(),
    "getUserById"
  );
}

async function findUserByEmail(client, email) {
  const safeEmail = String(email).replace(/'/g, "''");

  const response = await withRetry(
    () =>
      client
        .api("/users")
        .filter(`mail eq '${safeEmail}' or userPrincipalName eq '${safeEmail}'`)
        .select("id,displayName,userPrincipalName,mail,department,jobTitle,officeLocation,accountEnabled,assignedLicenses")
        .top(1)
        .get(),
    "findUserByEmail"
  );

  return (response.value || [])[0] || null;
}

// Write operations: no automatic retry.
async function createUser(client, payload) {
  return client.api("/users").post(payload);
}

async function updateUser(client, userId, updates) {
  return client
    .api(`/users/${encodeURIComponent(userId)}`)
    .patch(updates);
}

async function assignManager(client, userId, managerId) {
  return client
    .api(`/users/${encodeURIComponent(userId)}/manager/$ref`)
    .put({
      "@odata.id": `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(managerId)}`
    });
}

async function assignLicense(client, userId, skuId) {
  return client
    .api(`/users/${encodeURIComponent(userId)}/assignLicense`)
    .post({
      addLicenses: [{ skuId }],
      removeLicenses: []
    });
}

async function removeLicense(client, userId, skuId) {
  return client
    .api(`/users/${encodeURIComponent(userId)}/assignLicense`)
    .post({
      addLicenses: [],
      removeLicenses: [skuId]
    });
}

async function addGroupMember(client, groupId, userId) {
  return client
    .api(`/groups/${encodeURIComponent(groupId)}/members/$ref`)
    .post({
      "@odata.id": `https://graph.microsoft.com/v1.0/directoryObjects/${encodeURIComponent(userId)}`
    });
}

async function removeGroupMember(client, groupId, userId) {
  return client
    .api(`/groups/${encodeURIComponent(groupId)}/members/${encodeURIComponent(userId)}/$ref`)
    .delete();
}

async function disableUser(client, userId) {
  return client
    .api(`/users/${encodeURIComponent(userId)}`)
    .patch({
      accountEnabled: false
    });
}

async function revokeSignInSessions(client, userId) {
  return client
    .api(`/users/${encodeURIComponent(userId)}/revokeSignInSessions`)
    .post({});
}

module.exports = {
  getUsers,
  checkMailNickname,
  getGroups,
  getLicenses,
  getUserById,
  findUserByEmail,
  createUser,
  updateUser,
  assignManager,
  assignLicense,
  removeLicense,
  addGroupMember,
  removeGroupMember,
  disableUser,
  revokeSignInSessions
};
