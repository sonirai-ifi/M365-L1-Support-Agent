const mockUsers = [
  {
    id: "1",
    displayName: "Soni Rai",
    userPrincipalName: "soni.rai@saveonazure.com",
    mail: "soni.rai@saveonazure.com",
    department: "IT",
    jobTitle: "Engineer",
    officeLocation: "Noida"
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
    membershipRule: "(user.department -eq \"Engineering\")"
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
  return mockUsers.find((u) => (u.userPrincipalName || "").startsWith(`${mailNickname}@`)) || null;
}

async function listGroups() {
  return mockGroups;
}

async function listLicenses() {
  return mockLicenses;
}

async function findUserByEmail(email) {
  return mockUsers.find((u) => u.mail === email || u.userPrincipalName === email) || null;
}

async function createUser(payload) {
  const created = {
    id: `mock-${mockUsers.length + 1}`,
    displayName: payload.displayName,
    userPrincipalName: payload.userPrincipalName,
    mail: payload.mail || payload.userPrincipalName,
    department: payload.department || "",
    jobTitle: payload.jobTitle || "",
    officeLocation: payload.officeLocation || ""
  };
  mockUsers.push(created);
  return created;
}

async function assignManager() {
  return { status: "assigned" };
}

async function assignLicense() {
  return { status: "assigned" };
}

async function addGroupMember() {
  return { status: "added" };
}

module.exports = {
  mode: "mock",
  listUsers,
  checkMailNickname,
  listGroups,
  listLicenses,
  findUserByEmail,
  createUser,
  assignManager,
  assignLicense,
  addGroupMember
};
