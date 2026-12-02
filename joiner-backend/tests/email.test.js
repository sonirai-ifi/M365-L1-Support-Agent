const test = require("node:test");
const assert = require("node:assert/strict");
const { createBaseAlias } = require("../src/services/emailService");

test("createBaseAlias normalizes names", () => {
  const alias = createBaseAlias("  Sôni ", "Räi");
  assert.equal(alias, "soni.rai");
});
