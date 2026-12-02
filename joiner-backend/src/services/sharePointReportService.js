const { config } = require("../config/env");

async function saveExecutionReport(executionRecord) {
  if (!config.sharePoint.enabled) {
    return {
      status: "skipped",
      reason: "sharepoint_reporting_disabled"
    };
  }
  if (!config.sharePoint.siteId || !config.sharePoint.driveId || !config.sharePoint.folder) {
    return {
      status: "skipped",
      reason: "sharepoint_reporting_not_configured"
    };
  }
  return {
    status: "pending_implementation",
    reason: "sharepoint_upload_not_implemented_in_poc",
    requestId: executionRecord.requestId
  };
}

module.exports = {
  saveExecutionReport
};
