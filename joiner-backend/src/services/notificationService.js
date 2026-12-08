
const { HOLD_REASONS } = require("../constants/requestStatus");

function createLicenseUnavailableNotification(request) {
  return {
    eventType: HOLD_REASONS.LICENSE_UNAVAILABLE,
    requestId: request.requestId || null,
    employee: {
      name: request.employee?.displayName || null,
      email: request.employee?.email || null
    },
    requiredLicense: request.requiredLicense,
    status: "ON_HOLD",
    recipients: ["HR", "MSP_OPERATIONS"],
    message: `The required ${request.requiredLicense} licence is unavailable. The request is on hold until a licence becomes available.`
  };
}

module.exports = {
  createLicenseUnavailableNotification
};
