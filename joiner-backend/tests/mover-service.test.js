
const test = require("node:test");
const assert = require("node:assert/strict");

const mockGraphService = require("../src/services/mockGraphService");
const {
  validateMover,
  createMoverPreview
} = require("../src/services/moverService");

test("validates an existing employee", async () => {
  const result = await validateMover(mockGraphService, {
    employee: {
      email: "soni.rai@saveonazure.com"
    },
    changes: {
      department: "Engineering"
    }
  });

  assert.equal(result.valid, true);
  assert.equal(result.details.employee.id, "1");
});

test("detects an employee who does not exist", async () => {
  const result = await validateMover(mockGraphService, {
    employee: {
      email: "unknown@saveonazure.com"
    },
    changes: {
      department: "Engineering"
    }
  });

  assert.equal(result.valid, false);
  assert.ok(
    result.errors.some((error) =>
      error.message.includes("not found")
    )
  );
});

test("creates a Mover preview without executing changes", async () => {
  const result = await createMoverPreview(mockGraphService, {
    employee: {
      email: "soni.rai@saveonazure.com"
    },
    changes: {
      department: "Engineering",
      jobTitle: "Software Engineer"
    }
  });

  assert.equal(result.validation.valid, true);
  assert.ok(Array.isArray(result.operations));
  assert.ok(
    result.operations.some(
      (operation) => operation.step === "updateEmployeeProfile"
    )
  );
});


test("identifies E5 requirement when employee moves to Finance", async () => {
  const result = await validateMover(mockGraphService, {
    employee: {
      email: "soni.rai@saveonazure.com"
    },
    changes: {
      department: "Finance"
    }
  });

  assert.equal(result.valid, true);
  assert.equal(result.details.license.required, "E5");
  assert.equal(
    result.details.license.reason,
    "Critical department"
  );
});

test("blocks Mover request when required E5 licence is unavailable", async () => {
  const noE5AvailabilityService = {
    ...mockGraphService,

    listLicenses: async () => {
      const licenses = await mockGraphService.listLicenses();

      return licenses.map((license) =>
        license.skuId === "mock-e5"
          ? {
              ...license,
              consumedUnits: license.prepaidUnits.enabled
            }
          : license
      );
    }
  };

  const result = await validateMover(noE5AvailabilityService, {
    employee: {
      email: "soni.rai@saveonazure.com"
    },
    changes: {
      department: "Finance"
    }
  });

  assert.equal(result.valid, false);

  assert.ok(
    result.errors.some((error) =>
      error.message.includes("E5 licence is unavailable")
    )
  );
});

test("sets Mover preview to ON_HOLD when E5 licence is unavailable", async () => {
  const {
    REQUEST_STATUS,
    HOLD_REASONS
  } = require("../src/constants/requestStatus");

  const noE5AvailabilityService = {
    ...mockGraphService,
    listLicenses: async () => {
      const licenses = await mockGraphService.listLicenses();

      return licenses.map((license) =>
        license.skuId === "mock-e5"
          ? {
              ...license,
              consumedUnits: license.prepaidUnits.enabled
            }
          : license
      );
    }
  };

  const result = await createMoverPreview(noE5AvailabilityService, {
    employee: {
      email: "soni.rai@saveonazure.com"
    },
    changes: {
      department: "Finance"
    }
  });

  assert.equal(result.validation.valid, false);
  assert.equal(result.requestStatus, REQUEST_STATUS.ON_HOLD);
  assert.equal(result.holdReason, HOLD_REASONS.LICENSE_UNAVAILABLE);
});


test("includes employee details and both recipients in licence-unavailable notification", async () => {
  const noE5AvailabilityService = {
    ...mockGraphService,
    listLicenses: async () => {
      const licenses = await mockGraphService.listLicenses();

      return licenses.map((license) =>
        license.skuId === "mock-e5"
          ? {
              ...license,
              consumedUnits: license.prepaidUnits.enabled
            }
          : license
      );
    }
  };

  const result = await createMoverPreview(noE5AvailabilityService, {
    employee: {
      email: "soni.rai@saveonazure.com"
    },
    changes: {
      department: "Finance"
    }
  });

  assert.ok(result.notification);
  assert.equal(
    result.notification.employee.email,
    "soni.rai@saveonazure.com"
  );
  assert.equal(result.notification.requiredLicense, "E5");
  assert.equal(result.notification.status, "ON_HOLD");

  assert.deepEqual(
    result.notification.recipients,
    ["HR", "MSP_OPERATIONS"]
  );
});
