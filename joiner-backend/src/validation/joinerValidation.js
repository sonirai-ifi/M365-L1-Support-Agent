function isNonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidDate(value) {
  return !Number.isNaN(Date.parse(value));
}

function validateJoinerRequest(payload) {
  const errors = [];
  const employee = payload?.employee || {};

  if (!isNonEmpty(employee.firstName)) errors.push({ field: "employee.firstName", message: "First name is required." });
  if (!isNonEmpty(employee.lastName)) errors.push({ field: "employee.lastName", message: "Last name is required." });
  if (!isNonEmpty(employee.joiningDate) || !isValidDate(employee.joiningDate)) {
    errors.push({ field: "employee.joiningDate", message: "Joining date is required and must be a valid date." });
  }
  if (!isNonEmpty(employee.department)) errors.push({ field: "employee.department", message: "Department is required." });
  if (!isNonEmpty(employee.jobTitle)) errors.push({ field: "employee.jobTitle", message: "Job title is required." });
  if (!isNonEmpty(employee.officeLocation)) errors.push({ field: "employee.officeLocation", message: "Office location is required." });
  if (!isNonEmpty(employee.managerEmail)) errors.push({ field: "employee.managerEmail", message: "Manager email is required." });

  const license = employee.requestedLicense;
  if (!["E3", "E5"].includes(license)) {
    errors.push({ field: "employee.requestedLicense", message: "Requested license must be E3 or E5." });
  }

  if (employee.requiredGroups && !Array.isArray(employee.requiredGroups)) {
    errors.push({ field: "employee.requiredGroups", message: "requiredGroups must be an array." });
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

module.exports = {
  validateJoinerRequest
};
