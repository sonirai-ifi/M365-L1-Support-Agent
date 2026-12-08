
const mockUsers = [
  {
    id: "1",
    displayName: "Soni Rai",
    userPrincipalName: "soni.rai@saveonazure.com",
    mail: "soni.rai@saveonazure.com",
    department: "IT",
    jobTitle: "Engineer",
    officeLocation: "Noida",
    accountEnabled: true,
    managerId: null,
    assignedLicenseIds: [],
    groupIds: [],
    signInSessionsRevoked: false
  }
];

const mockGroups = [
  {
    id: "g1",
    displayName: "IFI-Joiners-Security",
    groupTypes: [],
    securityEnabled: true,
    mailEnabled: false,
    membershipRule: null
  },
  {
    id: "g2",
    displayName: "IFI-All-Employees",
    groupTypes: ["Unified"],
    securityEnabled: false,
    mailEnabled: true,
    membershipRule: null
  },
  {
    id: "g3",
    displayName: "IFI-Dynamic-Engineering",
    groupTypes: [],
    securityEnabled: true,
    mailEnabled: false,
    membershipRule: '(user.department -eq "Engineering")'
  }
];

const mockLicenses = [
  { skuId: "mock-e3", skuPartNumber: "ENTERPRISEPACK", consumedUnits: 30, prepaidUnits: { enabled: 100 } },
  { skuId: "mock-e5", skuPartNumber: "SPE_E5", consumedUnits: 10, prepaidUnits: { enabled: 30 } }
];

async function listUsers() {
  return mockUsers;
}

async function checkMailNickname(mailNickname) {
  return mockUsers.find(
    (u) => (u.userPrincipalName || "").startsWith(`${mailNickname}@`)
  ) || null;
}

async function listGroups() {
  return mockGroups;
}

async function listLicenses() {
  return mockLicenses;
}

async function findUserByEmail(email) {
  return mockUsers.find(
    (u) => u.mail === email || u.userPrincipalName === email
  ) || null;
}

async function createUser(payload) {
  const created = {
    id: `mock-${mockUsers.length + 1}`,
    displayName: payload.displayName,
    userPrincipalName: payload.userPrincipalName,
    mail: payload.mail || payload.userPrincipalName,
    department: payload.department || "",
    jobTitle: payload.jobTitle || "",
    officeLocation: payload.officeLocation || "",
    accountEnabled: payload.accountEnabled ?? true,
    managerId: null,
    assignedLicenseIds: [],
    groupIds: [],
    signInSessionsRevoked: false
  };

  mockUsers.push(created);
  return created;
}

async function updateUser(userId, updates) {
  const user = mockUsers.find((u) => u.id === userId);
  if (!user) throw new Error("Mock user not found.");

  Object.assign(user, updates);
  return user;
}

async function assignManager(userId, managerId) {
  const user = mockUsers.find((u) => u.id === userId);
  if (!user) throw new Error("Mock user not found.");

  user.managerId = managerId;
  return { status: "assigned", managerId };
}

async function assignLicense(userId, skuId) {
  const user = mockUsers.find((u) => u.id === userId);
  if (!user) throw new Error("Mock user not found.");

  if (!user.assignedLicenseIds.includes(skuId)) {
    user.assignedLicenseIds.push(skuId);
  }

  return { status: "assigned", skuId };
}

async function removeLicense(userId, skuId) {
  const user = mockUsers.find((u) => u.id === userId);
  if (!user) throw new Error("Mock user not found.");

  user.assignedLicenseIds = user.assignedLicenseIds.filter(
    (id) => id !== skuId
  );

  return { status: "removed", skuId };
}

async function addGroupMember(groupId, userId) {
  const user = mockUsers.find((u) => u.id === userId);
  const group = mockGroups.find((g) => g.id === groupId);

  if (!user) throw new Error("Mock user not found.");
  if (!group) throw new Error("Mock group not found.");

  if (!user.groupIds.includes(groupId)) {
    user.groupIds.push(groupId);
  }

  return { status: "added", groupId };
}

async function removeGroupMember(groupId, userId) {
  const user = mockUsers.find((u) => u.id === userId);
  if (!user) throw new Error("Mock user not found.");

  user.groupIds = user.groupIds.filter((id) => id !== groupId);
  return { status: "removed", groupId };
}

async function disableUser(userId) {
  const user = mockUsers.find((u) => u.id === userId);
  if (!user) throw new Error("Mock user not found.");

  user.accountEnabled = false;
  return { status: "disabled", userId };
}

async function revokeSignInSessions(userId) {
  const user = mockUsers.find((u) => u.id === userId);
  if (!user) throw new Error("Mock user not found.");

  user.signInSessionsRevoked = true;
  return { status: "revoked", userId };
}

module.exports = {
  mode: "mock",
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
