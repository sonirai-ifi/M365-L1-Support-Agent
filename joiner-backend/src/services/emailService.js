function normalizeName(name) {
  return String(name || "")
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, ".");
}

function createBaseAlias(firstName, lastName) {
  const first = normalizeName(firstName);
  const last = normalizeName(lastName);
  return `${first}.${last}`.replace(/\.+/g, ".").replace(/^\./, "").replace(/\.$/, "");
}

async function generateEmailSuggestions(graphService, employee, domain = "ifi.tech", maxSuggestions = 5) {
  const baseAlias = createBaseAlias(employee.firstName, employee.lastName);
  const suggestions = [];

  for (let i = 0; i < maxSuggestions; i += 1) {
    const alias = i === 0 ? baseAlias : `${baseAlias}${i + 1}`;
    const existing = await graphService.checkMailNickname(alias);
    suggestions.push({
      email: `${alias}@${domain}`,
      available: !existing
    });
  }

  return suggestions;
}

module.exports = {
  normalizeName,
  createBaseAlias,
  generateEmailSuggestions
};
