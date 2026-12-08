
const {
  createLicenseUnavailableNotification
} = require("./notificationService");
const {
  REQUEST_STATUS,
  HOLD_REASONS
} = require("../constants/requestStatus");
const { validateMoverRequest } = require("../validation/moverValidation");
const {
  determineLicense,
  checkLicenseAvailability
} = require("./licensePolicy");
const { config } = require("../config/env");

// Identify the type of group and whether direct membership is supported.
function classifyGroup(group) {
  const isDynamic = Boolean(group.membershipRule);

  const isUnified =
    Array.isArray(group.groupTypes) &&
    group.groupTypes.includes("Unified");

  const isDistributionList =
    group.mailEnabled && !group.securityEnabled && !isUnified;

  return {
    isDynamic,
    isUnified,
    isDistributionList,
    supportedForDirectMembership:
      !isDynamic && (group.securityEnabled || isUnified)
  };
}

// Identify the currently assigned E3/E5 licence.
function getManagedLicense(employee) {
  const assignedLicenses = employee.assignedLicenses || [];
  const assignedLicenseIds = employee.assignedLicenseIds || [];

  const assignedSkuIds = [
    ...assignedLicenses.map((license) => license.skuId),
    ...assignedLicenseIds
  ];

  for (const [licenseName, skuId] of Object.entries(config.licenseSkuMap)) {
    if (skuId && assignedSkuIds.includes(skuId)) {
      return licenseName;
    }
  }

  // Support synthetic mock SKU IDs.
  if (assignedSkuIds.includes("mock-e3")) return "E3";
  if (assignedSkuIds.includes("mock-e5")) return "E5";

  return null;
}

// Validate an existing employee's requested changes.
async function validateMover(graphService, payload) {
  const requestValidation = validateMoverRequest(payload);

  if (!requestValidation.valid) {
    return {
      valid: false,
      errors: requestValidation.errors
    };
  }

  const errors = [];

  // Find existing employee.
  const employee = await graphService.findUserByEmail(
    payload.employee.email
  );

  if (!employee) {
    return {
      valid: false,
      errors: [{
        field: "employee.email",
        message: "Employee was not found in the tenant."
      }]
    };
  }

  // Calculate the updated employee profile.
  const updatedProfile = {
    department: payload.changes.department ?? employee.department,
    jobTitle: payload.changes.jobTitle ?? employee.jobTitle,
    officeLocation:
      payload.changes.officeLocation ?? employee.officeLocation
  };

  // Determine required licence from the updated profile.
  const licenseDecision = determineLicense(updatedProfile);

  const licenses = await graphService.listLicenses();

  const targetSkuId =
    config.licenseSkuMap[licenseDecision.license] ||
    (licenseDecision.license === "E3" ? "mock-e3" : "mock-e5");

  const currentLicense = getManagedLicense(employee);

  const currentSkuId = currentLicense === "E3"
    ? config.licenseSkuMap.E3 || "mock-e3"
    : currentLicense === "E5"
      ? config.licenseSkuMap.E5 || "mock-e5"
      : null;

  let licenseAvailability = null;

  if (currentSkuId !== targetSkuId) {
    licenseAvailability = checkLicenseAvailability(
      licenses,
      targetSkuId
    );

    if (!licenseAvailability.available) {
      errors.push({
        field: "license",
        message: `Required ${licenseDecision.license} licence is unavailable.`
      });
    }
  }

  // Validate requested manager.
  let manager = null;

  if (payload.changes.managerEmail) {
    manager = await graphService.findUserByEmail(
      payload.changes.managerEmail
    );

    if (!manager) {
      errors.push({
        field: "changes.managerEmail",
        message: "Requested manager was not found in the tenant."
      });
    } else if (manager.id === employee.id) {
      errors.push({
        field: "changes.managerEmail",
        message: "An employee cannot be their own manager."
      });
    }
  }

  // Validate requested group memberships.
  const groups = await graphService.listGroups();
  const groupChecks = [];

  for (const groupId of payload.changes.requiredGroups || []) {
    const group = groups.find((item) => item.id === groupId);

    if (!group) {
      groupChecks.push({
        groupId,
        valid: false,
        reason: "group_not_found"
      });
      continue;
    }

    const classification = classifyGroup(group);

    if (
      classification.isDistributionList ||
      !classification.supportedForDirectMembership
    ) {
      groupChecks.push({
        groupId,
        valid: false,
        reason: "unsupported_group_type"
      });
      continue;
    }

    if (
      config.approvedGroupIds.length > 0 &&
      !config.approvedGroupIds.includes(groupId)
    ) {
      groupChecks.push({
        groupId,
        valid: false,
        reason: "group_not_approved"
      });
      continue;
    }

    groupChecks.push({
      groupId,
      valid: true,
      groupName: group.displayName
    });
  }

  groupChecks
    .filter((group) => !group.valid)
    .forEach((group) => {
      errors.push({
        field: "changes.requiredGroups",
        message: `${group.groupId}: ${group.reason}`
      });
    });

  return {
    valid: errors.length === 0,
    errors,
    details: {
      employee: {
        id: employee.id,
        displayName: employee.displayName,
        userPrincipalName: employee.userPrincipalName
      },
      updatedProfile,
      managerFound: payload.changes.managerEmail
        ? Boolean(manager)
        : null,
      license: {
        current: currentLicense,
        required: licenseDecision.license,
        reason: licenseDecision.reason,
        availability: licenseAvailability
      },
      groupChecks
    }
  };
}

// Generate a preview without modifying Microsoft 365.
async function createMoverPreview(graphService, payload) {
  const validation = await validateMover(graphService, payload);
  const licenseUnavailable = validation.errors?.some(
    (error) =>
        error.field === "license" &&
        error.message.includes("unavailable")
    );

    const requestStatus = licenseUnavailable
    ? REQUEST_STATUS.ON_HOLD
    : null;

    const holdReason = licenseUnavailable
    ? HOLD_REASONS.LICENSE_UNAVAILABLE
    : null;

    const notification = licenseUnavailable
        ? createLicenseUnavailableNotification({
            requestId: null,
            employee: {
                ...validation.details?.employee,
                email: payload.employee.email
            },
            requiredLicense: validation.details?.license?.required
            })
        : null;

  const executionMode = {
    dryRun: config.dryRun,
    writesEnabled: config.enableGraphWrites
  };

  if (!validation.valid) {
    return {
      validation,
      executionMode,
      requestStatus,
      holdReason,
      notification,
      operations: [
        {
          step: "validate",
          status: "blocked"
        }
      ]
    };
  }

  const changes = payload.changes;
  const details = validation.details;
  const operations = [];

  operations.push({
    step: "validate",
    status: "ready"
  });

  // Profile update.
  if (
    changes.department ||
    changes.jobTitle ||
    changes.officeLocation
  ) {
    operations.push({
      step: "updateEmployeeProfile",
      status: "pending",
      changes: {
        ...(changes.department && {
          department: changes.department
        }),
        ...(changes.jobTitle && {
          jobTitle: changes.jobTitle
        }),
        ...(changes.officeLocation && {
          officeLocation: changes.officeLocation
        })
      }
    });
  }

  // Manager update.
  if (changes.managerEmail) {
    operations.push({
      step: "assignManager",
      status: "pending",
      managerEmail: changes.managerEmail
    });
  }

  // Licence decision.
  if (details.license.current !== details.license.required) {
    operations.push({
      step: "changeLicense",
      status: "pending",
      currentLicense: details.license.current,
      requiredLicense: details.license.required,
      available: details.license.availability?.available || false
    });
  } else {
    operations.push({
      step: "licenseCheck",
      status: "no_change_required",
      license: details.license.required
    });
  }

  // Group additions.
  for (const group of details.groupChecks.filter((item) => item.valid)) {
    operations.push({
      step: "addGroupMember",
      status: "pending",
      groupId: group.groupId,
      groupName: group.groupName
    });
  }

  return {
    validation,
    executionMode,
    requestStatus,
    holdReason,
    notification,
    employee: details.employee,
    updatedProfile: details.updatedProfile,
    licenseDecision: details.license,
    operations
  };
}

module.exports = {
  validateMover,
  createMoverPreview
};
