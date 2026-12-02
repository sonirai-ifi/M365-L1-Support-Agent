const test = require("node:test");
const assert = require("node:assert/strict");
const { createPreview } = require("../src/services/joinerService");
const mockGraphService = require("../src/services/mockGraphService");

test("createPreview returns execution plan", async () => {
  const preview = await createPreview(mockGraphService, {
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
  assert.ok(Array.isArray(preview.operations));
  assert.equal(preview.operations[0].step, "validate");
});
