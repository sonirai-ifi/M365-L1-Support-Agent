
const { createGraphClient } = require("../graph/graphClientFactory");
const gateway = require("../graph/graphGateway");

function getClient() {
  return createGraphClient();
}

async function listUsers() {
  return gateway.getUsers(getClient());
}

async function checkMailNickname(mailNickname) {
  return gateway.checkMailNickname(getClient(), mailNickname);
}

async function listGroups() {
  return gateway.getGroups(getClient());
}

async function listLicenses() {
  return gateway.getLicenses(getClient());
}

async function findUserByEmail(email) {
  return gateway.findUserByEmail(getClient(), email);
}

async function createUser(payload) {
  return gateway.createUser(getClient(), payload);
}

async function updateUser(userId, updates) {
  return gateway.updateUser(getClient(), userId, updates);
}

async function assignManager(userId, managerId) {
  return gateway.assignManager(getClient(), userId, managerId);
}

async function assignLicense(userId, skuId) {
  return gateway.assignLicense(getClient(), userId, skuId);
}

async function removeLicense(userId, skuId) {
  return gateway.removeLicense(getClient(), userId, skuId);
}

async function addGroupMember(groupId, userId) {
  return gateway.addGroupMember(getClient(), groupId, userId);
}

async function removeGroupMember(groupId, userId) {
  return gateway.removeGroupMember(getClient(), groupId, userId);
}

async function disableUser(userId) {
  return gateway.disableUser(getClient(), userId);
}

async function revokeSignInSessions(userId) {
  return gateway.revokeSignInSessions(getClient(), userId);
}

module.exports = {
  mode: "live",
  listUsers,
  checkMailNickname,
  listGroups,
  listLicenses,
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
