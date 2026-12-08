
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  validateMoverRequest
} = require("../src/validation/moverValidation");

test("accepts a valid Mover request", () => {
  const result = validateMoverRequest({
    employee: {
      email: "asha.singh@ifi.tech"
    },
    changes: {
      department: "Finance",
      jobTitle: "Manager"
    }
  });

  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
});

test("rejects missing employee email", () => {
  const result = validateMoverRequest({
    employee: {},
    changes: {
      department: "Finance"
    }
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.some(
    error => error.field === "employee.email"
  ));
});

test("rejects an empty changes object", () => {
  const result = validateMoverRequest({
    employee: {
      email: "asha.singh@ifi.tech"
    },
    changes: {}
  });

  assert.equal(result.valid, false);
});

test("rejects client-supplied licence override", () => {
  const result = validateMoverRequest({
    employee: {
      email: "asha.singh@ifi.tech"
    },
    changes: {
      requestedLicense: "E5"
    }
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.some(
    error => error.field === "changes.requestedLicense"
  ));
});

test("rejects unsupported employee properties", () => {
  const result = validateMoverRequest({
    employee: {
      email: "asha.singh@ifi.tech"
    },
    changes: {
      accountEnabled: false
    }
  });

  assert.equal(result.valid, false);
});

test("rejects invalid group IDs", () => {
  const result = validateMoverRequest({
    employee: {
      email: "asha.singh@ifi.tech"
    },
    changes: {
      requiredGroups: ["group-123", ""]
    }
  });

  assert.equal(result.valid, false);
});

test("rejects duplicate group IDs", () => {
  const result = validateMoverRequest({
    employee: {
      email: "asha.singh@ifi.tech"
    },
    changes: {
      requiredGroups: ["group-123", "group-123"]
    }
  });

  assert.equal(result.valid, false);
});
