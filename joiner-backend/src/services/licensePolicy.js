
const E5_JOB_TITLE_KEYWORDS = [
  "vp",
  "vice president",
  "pmo",
  "coo",
  "cto",
  "founder",
  "director"
];
const E5_DEPARTMENTS = [
  "hr",
  "human resources",
  "finance"
];

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function determineLicense(employee) {
  const jobTitle = normalize(employee.jobTitle);
  const department = normalize(employee.department);

  const isExecutive = E5_JOB_TITLE_KEYWORDS.some((keyword) => {
    if (keyword === "vp") {
      return /\bvp\b/.test(jobTitle);
    }

    return jobTitle.includes(keyword);
  });

  const isCriticalDepartment = E5_DEPARTMENTS.includes(department);

  if (isExecutive || isCriticalDepartment) {
    return {
      license: "E5",
      reason: isExecutive
        ? "Executive-level role"
        : "Critical department"
    };
  }

  return {
    license: "E3",
    reason: "Default licence for managers, consultants and other employees"
  };
}


function checkLicenseAvailability(licenses, skuId) {
  const subscription = licenses.find(
    (license) => license.skuId === skuId
  );

  if (!subscription) {
    return {
      available: false,
      availableCount: 0,
      reason: "licence_not_found"
    };
  }

  const total = subscription.prepaidUnits?.enabled || 0;
  const consumed = subscription.consumedUnits || 0;
  const availableCount = Math.max(0, total - consumed);

  return {
    available: availableCount > 0,
    availableCount,
    reason: availableCount > 0
      ? "licence_available"
      : "no_licences_available"
  };
}

module.exports = {
  determineLicense,
  checkLicenseAvailability
};


