
function isNonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validateMoverRequest(payload) {
  const errors = [];

  const employee = payload?.employee;
  const changes = payload?.changes;

  if (!employee || typeof employee !== "object" || Array.isArray(employee)) {
    errors.push({
      field: "employee",
      message: "Employee details are required."
    });
  }

  if (!isNonEmpty(employee?.email)) {
    errors.push({
      field: "employee.email",
      message: "Employee email is required."
    });
  }

  if (!changes || typeof changes !== "object" || Array.isArray(changes)) {
    errors.push({
      field: "changes",
      message: "Changes must be provided as an object."
    });

    return { valid: false, errors };
  }

  const allowedChanges = [
    "department",
    "jobTitle",
    "officeLocation",
    "managerEmail",
    "requiredGroups"
  ];

  const requestedChanges = Object.keys(changes);

  if (requestedChanges.length === 0) {
    errors.push({
      field: "changes",
      message: "At least one employee change must be provided."
    });
  }

  for (const field of requestedChanges) {
    if (!allowedChanges.includes(field)) {
      errors.push({
        field: `changes.${field}`,
        message: "This property cannot be changed through the Mover workflow."
      });
    }
  }

  for (const field of [
    "department",
    "jobTitle",
    "officeLocation",
    "managerEmail"
  ]) {
    if (field in changes && !isNonEmpty(changes[field])) {
      errors.push({
        field: `changes.${field}`,
        message: `${field} cannot be empty.`
      });
    }
  }

  if ("requiredGroups" in changes) {
    if (
      !Array.isArray(changes.requiredGroups) ||
      changes.requiredGroups.some((id) => !isNonEmpty(id))
    ) {
      errors.push({
        field: "changes.requiredGroups",
        message: "requiredGroups must contain non-empty group IDs."
      });
    } else if (
      new Set(changes.requiredGroups).size !== changes.requiredGroups.length
    ) {
      errors.push({
        field: "changes.requiredGroups",
        message: "Duplicate group IDs are not allowed."
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

module.exports = {
  validateMoverRequest
};
