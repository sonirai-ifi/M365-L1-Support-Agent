const test = require("node:test");
const assert = require("node:assert/strict");
const { validateJoinerRequest } = require("../src/validation/joinerValidation");

test("validateJoinerRequest rejects missing fields", () => {
  const result = validateJoinerRequest({ employee: {} });
  assert.equal(result.valid, false);
  assert.ok(result.errors.length > 0);
});

test("validateJoinerRequest accepts required fields", () => {
  const result = validateJoinerRequest({
    employee: {
      firstName: "Asha",
      lastName: "Singh",
      joiningDate: "2026-12-10",
      department: "Engineering",
      jobTitle: "Analyst",
      officeLocation: "Noida",
      managerEmail: "soni.rai@saveonazure.com",
      requestedLicense: "E3",
      requiredGroups: []
    }
  });
  assert.equal(result.valid, true);
});
