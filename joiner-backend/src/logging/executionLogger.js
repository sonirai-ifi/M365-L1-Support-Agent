const crypto = require("node:crypto");
const { info } = require("./logger");

function createExecutionRecord(input) {
  const startedAt = new Date();
  return {
    requestId: crypto.randomUUID(),
    timestamp: startedAt.toISOString(),
    status: "started",
    employee: input.employee ? { ...input.employee } : null,
    validation: null,
    proposedEmail: null,
    userCreation: null,
    licenseAssignment: null,
    managerAssignment: null,
    groupAssignment: null,
    actions: [],
    errors: [],
    executionTimeMs: 0
  };
}

function addAction(record, action, result) {
  record.actions.push({
    action,
    status: result?.status || "unknown",
    details: result?.details || null,
    timestamp: new Date().toISOString()
  });
}

function finishRecord(record, status) {
  record.status = status;
  record.executionTimeMs = Date.now() - new Date(record.timestamp).getTime();
  info("joiner-execution", {
    requestId: record.requestId,
    status: record.status,
    executionTimeMs: record.executionTimeMs,
    actionCount: record.actions.length,
    errorCount: record.errors.length
  });
  return record;
}

module.exports = {
  createExecutionRecord,
  addAction,
  finishRecord
};
