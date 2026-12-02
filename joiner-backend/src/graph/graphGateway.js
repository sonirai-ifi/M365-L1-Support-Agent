const { warn } = require("../logging/logger");

function isRetriable(error) {
  const status = error?.statusCode || error?.code;
  return status === 429 || status === 503 || status === 504;
}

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
    () => client.api("/users").select("id,displayName,userPrincipalName,mail,department,jobTitle,officeLocation").top(50).get(),
    "getUsers"
  );
  return response.value || [];
}

async function checkMailNickname(client, mailNickname) {
  const response = await withRetry(
    () => client.api("/users").filter(`mailNickname eq '${mailNickname}'`).select("id,mailNickname,userPrincipalName").top(1).get(),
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
    () => client.api(`/users/${userId}`).select("id,displayName,userPrincipalName,mail").get(),
    "getUserById"
  );
}

async function findUserByEmail(client, email) {
  const response = await withRetry(
    () => client.api("/users").filter(`mail eq '${email}' or userPrincipalName eq '${email}'`).select("id,mail,userPrincipalName").top(1).get(),
    "findUserByEmail"
  );
  return (response.value || [])[0] || null;
}

async function createUser(client, payload) {
  return withRetry(() => client.api("/users").post(payload), "createUser");
}

async function assignManager(client, userId, managerId) {
  return withRetry(
    () =>
      client.api(`/users/${userId}/manager/$ref`).put({
        "@odata.id": `https://graph.microsoft.com/v1.0/users/${managerId}`
      }),
    "assignManager"
  );
}

async function assignLicense(client, userId, skuId) {
  return withRetry(
    () =>
      client.api(`/users/${userId}/assignLicense`).post({
        addLicenses: [{ skuId }],
        removeLicenses: []
      }),
    "assignLicense"
  );
}

async function addGroupMember(client, groupId, userId) {
  return withRetry(
    () =>
      client.api(`/groups/${groupId}/members/$ref`).post({
        "@odata.id": `https://graph.microsoft.com/v1.0/directoryObjects/${userId}`
      }),
    "addGroupMember"
  );
}

module.exports = {
  getUsers,
  checkMailNickname,
  getGroups,
  getLicenses,
  getUserById,
  findUserByEmail,
  createUser,
  assignManager,
  assignLicense,
  addGroupMember
};
