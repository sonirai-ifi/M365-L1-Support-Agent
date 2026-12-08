
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  createLicenseUnavailableNotification
} = require("../src/services/notificationService");

test("creates a licence-unavailable notification", () => {
  const notification = createLicenseUnavailableNotification({
    requestId: "JML-001",
    employee: {
      displayName: "Soni Rai",
      email: "soni.rai@ifi.tech"
    },
    requiredLicense: "E5"
  });

  assert.equal(
    notification.eventType,
    "LICENSE_UNAVAILABLE"
  );

  assert.equal(notification.requestId, "JML-001");
  assert.equal(notification.employee.name, "Soni Rai");
  assert.equal(notification.requiredLicense, "E5");
  assert.equal(notification.status, "ON_HOLD");
});

test("includes both HR and MSP Operations as recipients", () => {
  const notification = createLicenseUnavailableNotification({
    requestId: "JML-002",
    employee: {
      displayName: "Asha Singh",
      email: "asha.singh@ifi.tech"
    },
    requiredLicense: "E5"
  });

  assert.deepEqual(notification.recipients, [
    "HR",
    "MSP_OPERATIONS"
  ]);
});
