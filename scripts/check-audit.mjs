import { readFileSync } from "node:fs";

const reportPath = process.argv[2];

if (!reportPath) {
  console.error("Usage: node scripts/check-audit.mjs <npm-audit-json-file>");
  process.exit(2);
}

let report;

try {
  report = JSON.parse(readFileSync(reportPath, "utf8"));
} catch (error) {
  console.error("Unable to read a valid npm audit JSON report:", error.message);
  process.exit(2);
}

if (!report || typeof report !== "object" || Array.isArray(report)) {
  console.error("Invalid npm audit report: expected a JSON object.");
  process.exit(2);
}

if (report.error) {
  console.error("npm audit returned an error:", report.error.summary ?? report.error.code ?? "Unknown error");
  process.exit(2);
}

if (
  !report.vulnerabilities ||
  typeof report.vulnerabilities !== "object" ||
  Array.isArray(report.vulnerabilities)
) {
  console.error("Invalid npm audit report: missing vulnerabilities object.");
  process.exit(2);
}

const validSeverities = new Set(["info", "low", "moderate", "high", "critical"]);
const vulnerabilities = Object.entries(report.vulnerabilities);

for (const [name, vulnerability] of vulnerabilities) {
  if (
    !vulnerability ||
    typeof vulnerability !== "object" ||
    !validSeverities.has(vulnerability.severity)
  ) {
    console.error(`Invalid vulnerability entry for "${name}": missing or unknown severity.`);
    process.exit(2);
  }
}

if (vulnerabilities.length > 0) {
  const findings = vulnerabilities.map(([name, vulnerability]) => ({
    name,
    severity: vulnerability.severity,
    advisories: (Array.isArray(vulnerability.via) ? vulnerability.via : [])
      .filter((entry) => typeof entry === "object" && entry !== null)
      .map((advisory) => advisory.url ?? advisory.title)
      .filter(Boolean),
  }));

  console.error("Dependency vulnerabilities detected; the audit is blocking:");
  console.error(JSON.stringify(findings, null, 2));
  process.exit(1);
}

console.log("Audit passed: no dependency vulnerabilities detected.");
