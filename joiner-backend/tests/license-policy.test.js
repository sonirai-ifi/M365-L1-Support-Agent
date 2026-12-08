
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  determineLicense,
  checkLicenseAvailability
} = require("../src/services/licensePolicy");

test("assigns E5 to VP", () => {
  assert.equal(
    determineLicense({ jobTitle: "VP Engineering", department: "IT" }).license,
    "E5"
  );
});

test("assigns E5 to Founder", () => {
  assert.equal(
    determineLicense({ jobTitle: "Founder", department: "IT" }).license,
    "E5"
  );
});

test("assigns E5 to HR employees", () => {
  assert.equal(
    determineLicense({ jobTitle: "Manager", department: "HR" }).license,
    "E5"
  );
});

test("assigns E5 to Finance employees", () => {
  assert.equal(
    determineLicense({ jobTitle: "Consultant", department: "Finance" }).license,
    "E5"
  );
});

test("assigns E3 to managers in other departments", () => {
  assert.equal(
    determineLicense({ jobTitle: "Manager", department: "IT" }).license,
    "E3"
  );
});

test("assigns E3 to consultants in other departments", () => {
  assert.equal(
    determineLicense({ jobTitle: "Consultant", department: "IT" }).license,
    "E3"
  );
});

test("detects available licences", () => {
  const result = checkLicenseAvailability(
    [
      {
        skuId: "mock-e3",
        consumedUnits: 30,
        prepaidUnits: { enabled: 100 }
      }
    ],
    "mock-e3"
  );

  assert.equal(result.available, true);
  assert.equal(result.availableCount, 70);
});

test("detects when no licences are available", () => {
  const result = checkLicenseAvailability(
    [
      {
        skuId: "mock-e5",
        consumedUnits: 100,
        prepaidUnits: { enabled: 100 }
      }
    ],
    "mock-e5"
  );

  assert.equal(result.available, false);
  assert.equal(result.availableCount, 0);
});

test("detects when a licence SKU is missing", () => {
  const result = checkLicenseAvailability([], "unknown-sku");

  assert.equal(result.available, false);
  assert.equal(result.reason, "licence_not_found");
});
