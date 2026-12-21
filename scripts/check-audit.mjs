import { readFileSync } from "node:fs";

const reportPath = process.argv[2];
const scope = process.argv[3] ?? "all";

if (!reportPath || !["all", "production"].includes(scope)) {
  console.error("Usage: node scripts/check-audit.mjs <npm-audit-json-file> [all|production]");
  process.exit(2);
}

let report;

try {
  report = JSON.parse(readFileSync(reportPath, "utf8"));
} catch (error) {
  console.error("Unable to read a valid npm audit JSON report:", error.message);
  process.exit(2);
}

if (report.error) {
  console.error("npm audit returned an error:", report.error.summary ?? report.error.code);
  process.exit(2);
}

const vulnerabilities = Object.entries(report.vulnerabilities ?? {}).map(
  ([name, vulnerability]) => ({
    name,
    severity: vulnerability.severity ?? "unknown",
    dependencyType: vulnerability.isDirect ? "direct" : "transitive",
    range: vulnerability.range ?? "not specified",
    fixAvailable: vulnerability.fixAvailable ?? false,
    advisories: (vulnerability.via ?? [])
      .filter((entry) => typeof entry === "object" && entry !== null)
      .map((advisory) => ({
        title: advisory.title ?? "Untitled advisory",
        url: advisory.url ?? null,
        range: advisory.range ?? null,
      })),
  }),
);

const severityOrder = ["critical", "high", "moderate", "low", "unknown"];
vulnerabilities.sort(
  (left, right) =>
    severityOrder.indexOf(left.severity) - severityOrder.indexOf(right.severity) ||
    left.name.localeCompare(right.name),
);

const counts = Object.fromEntries(
  severityOrder.map((severity) => [
    severity,
    vulnerabilities.filter((item) => item.severity === severity).length,
  ]),
);

console.log(`Dependency audit scope: ${scope}`);
console.log(`Total vulnerable packages: ${vulnerabilities.length}`);
console.log(
  "Severity totals: " +
    severityOrder
      .filter((severity) => counts[severity] > 0)
      .map((severity) => `${severity}=${counts[severity]}`)
      .join(", "),
);

if (vulnerabilities.length > 0) {
  console.log("Vulnerability details:");
  console.log(JSON.stringify(vulnerabilities, null, 2));
} else {
  console.log("No dependency vulnerabilities reported by npm audit.");
}

const blocking = vulnerabilities.filter((item) =>
  ["high", "critical"].includes(item.severity),
);

if (blocking.length > 0) {
  console.error(
    `Audit failed: ${blocking.length} high/critical vulnerability package(s) require attention.`,
  );
  process.exit(1);
}

console.log(
  "Audit passed: no high/critical vulnerabilities. Moderate and low findings, if any, are reported above.",
);
