const { validateJoinerRequest } = require("../validation/joinerValidation");
const { generateEmailSuggestions } = require("./emailService");
const { createExecutionRecord, addAction, finishRecord } = require("../logging/executionLogger");
const { config } = require("../config/env");
const { saveExecutionReport } = require("./sharePointReportService");

function classifyGroup(group) {
  const isDynamic = Boolean(group.membershipRule);
  const isUnified = Array.isArray(group.groupTypes) && group.groupTypes.includes("Unified");
  const isDistributionList = group.mailEnabled && !group.securityEnabled && !isUnified;
  return {
    isDynamic,
    isUnified,
    isDistributionList,
    supportedForDirectMembership: !isDynamic && (group.securityEnabled || isUnified)
  };
}

async function validateRequest(graphService, payload) {
  const validation = validateJoinerRequest(payload);
  if (!validation.valid) {
    return {
      valid: false,
      errors: validation.errors
    };
  }

  const manager = await graphService.findUserByEmail(payload.employee.managerEmail);
  const licenses = await graphService.listLicenses();
  const groups = await graphService.listGroups();
  const emailSuggestions = await generateEmailSuggestions(graphService, payload.employee);

  const errors = [];
  if (!manager) {
    errors.push({
      field: "employee.managerEmail",
      message: "Manager was not found in tenant."
    });
  }

  const licenseSkuId = config.licenseSkuMap[payload.employee.requestedLicense];
  if (!licenseSkuId) {
    errors.push({
      field: "employee.requestedLicense",
      message: `License SKU mapping for ${payload.employee.requestedLicense} is not configured.`
    });
  } else {
    const exists = licenses.some((license) => license.skuId === licenseSkuId);
    if (!exists) {
      errors.push({
        field: "employee.requestedLicense",
        message: `Configured SKU ${licenseSkuId} was not found in subscribed SKUs.`
      });
    }
  }

  const requestedGroups = payload.employee.requiredGroups || [];
  const groupResults = requestedGroups.map((groupId) => {
    const found = groups.find((group) => group.id === groupId);
    if (!found) {
      return { groupId, valid: false, reason: "group_not_found" };
    }
    const classification = classifyGroup(found);
    if (classification.isDistributionList) {
      return { groupId, valid: false, reason: "distribution_list_requires_exchange_online" };
    }
    if (!classification.supportedForDirectMembership) {
      return { groupId, valid: false, reason: "unsupported_group_type" };
    }
    return { groupId, valid: true };
  });

  groupResults
    .filter((g) => !g.valid)
    .forEach((g) => errors.push({ field: "employee.requiredGroups", message: `${g.groupId}: ${g.reason}` }));

  return {
    valid: errors.length === 0,
    errors,
    details: {
      managerFound: Boolean(manager),
      emailSuggestions,
      groupChecks: groupResults
    }
  };
}

async function createPreview(graphService, payload) {
  const validationResult = await validateRequest(graphService, payload);
  return {
    validation: validationResult,
    executionMode: {
      dryRun: config.dryRun,
      writesEnabled: config.enableGraphWrites
    },
    operations: [
      { step: "validate", status: validationResult.valid ? "ready" : "blocked" },
      { step: "createUser", status: validationResult.valid ? "pending" : "blocked" },
      { step: "assignLicense", status: validationResult.valid ? "pending" : "blocked" },
      { step: "assignManager", status: validationResult.valid ? "pending" : "blocked" },
      { step: "addGroups", status: validationResult.valid ? "pending" : "blocked" }
    ]
  };
}

function requireWriteSafety(payload) {
  if (config.dryRun || !config.enableGraphWrites) {
    return {
      allowed: false,
      code: "write_operations_disabled",
      message: "Write operations are disabled. Set DRY_RUN=false and ENABLE_GRAPH_WRITES=true to enable."
    };
  }
  if (config.requireExecutionApproval && !payload?.approvedExecution) {
    return {
      allowed: false,
      code: "approval_required",
      message: "approvedExecution=true is required to run joiner/create."
    };
  }
  return { allowed: true };
}

async function executeJoiner(graphService, payload) {
  const execution = createExecutionRecord(payload);

  const safety = requireWriteSafety(payload);
  if (!safety.allowed) {
    execution.errors.push({ code: safety.code, message: safety.message });
    finishRecord(execution, "blocked");
    return { statusCode: 409, execution };
  }

  const validation = await validateRequest(graphService, payload);
  execution.validation = validation;
  addAction(execution, "validate", { status: validation.valid ? "success" : "failed", details: validation.errors });
  if (!validation.valid) {
    execution.errors.push(...validation.errors);
    finishRecord(execution, "failed_validation");
    return { statusCode: 400, execution };
  }

  const firstAvailableEmail = validation.details.emailSuggestions.find((s) => s.available)?.email;
  if (!firstAvailableEmail) {
    execution.errors.push({ code: "email_unavailable", message: "No available email found in generated suggestions." });
    finishRecord(execution, "failed");
    return { statusCode: 409, execution };
  }
  execution.proposedEmail = firstAvailableEmail;

  const displayName = `${payload.employee.firstName} ${payload.employee.lastName}`.trim();
  const userPayload = {
    accountEnabled: true,
    displayName,
    mailNickname: firstAvailableEmail.split("@")[0],
    userPrincipalName: firstAvailableEmail,
    department: payload.employee.department,
    jobTitle: payload.employee.jobTitle,
    officeLocation: payload.employee.officeLocation,
    passwordProfile: {
      forceChangePasswordNextSignIn: true,
      password: payload.initialPassword
    }
  };

  const createdUser = await graphService.createUser(userPayload);
  execution.userCreation = {
    status: "success",
    userId: createdUser.id,
    userPrincipalName: createdUser.userPrincipalName
  };
  addAction(execution, "createUser", { status: "success", details: execution.userCreation });

  const skuId = config.licenseSkuMap[payload.employee.requestedLicense];
  await graphService.assignLicense(createdUser.id, skuId);
  execution.licenseAssignment = { status: "success", skuId };
  addAction(execution, "assignLicense", { status: "success", details: execution.licenseAssignment });

  const manager = await graphService.findUserByEmail(payload.employee.managerEmail);
  await graphService.assignManager(createdUser.id, manager.id);
  execution.managerAssignment = { status: "success", managerId: manager.id };
  addAction(execution, "assignManager", { status: "success", details: execution.managerAssignment });

  const groupResults = [];
  for (const groupId of payload.employee.requiredGroups || []) {
    await graphService.addGroupMember(groupId, createdUser.id);
    groupResults.push({ groupId, status: "success" });
  }
  execution.groupAssignment = { status: "success", groups: groupResults };
  addAction(execution, "addGroups", { status: "success", details: execution.groupAssignment });

  execution.report = await saveExecutionReport(execution);
  finishRecord(execution, "completed");
  return { statusCode: 201, execution };
}

module.exports = {
  validateRequest,
  createPreview,
  executeJoiner
};
