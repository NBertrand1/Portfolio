import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const auditScript = fileURLToPath(
  new URL("../../../scripts/check-audit.mjs", import.meta.url),
);

function runAudit(reportContent) {
  const directory = mkdtempSync(join(tmpdir(), "portfolio-audit-"));
  const reportPath = join(directory, "audit.json");

  try {
    writeFileSync(reportPath, reportContent);
    return spawnSync(process.execPath, [auditScript, reportPath], {
      encoding: "utf8",
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

describe("dependency audit policy", () => {
  it("passes when the report contains no vulnerabilities", () => {
    const result = runAudit(JSON.stringify({ vulnerabilities: {} }));

    expect(result.status).toBe(0);
    expect(result.stdout).toContain("no dependency vulnerabilities");
  });

  it.each(["low", "moderate", "high", "critical"])(
    "blocks a %s vulnerability",
    (severity) => {
      const result = runAudit(
        JSON.stringify({
          vulnerabilities: {
            "affected-package": {
              severity,
              via: [{ title: "Test advisory", url: "https://example.com/advisory" }],
            },
          },
        }),
      );

      expect(result.status).toBe(1);
      expect(result.stderr).toContain("affected-package");
      expect(result.stderr).toContain(severity);
    },
  );

  it("rejects malformed JSON reports", () => {
    const result = runAudit("{invalid json");

    expect(result.status).toBe(2);
    expect(result.stderr).toContain("Unable to read a valid npm audit JSON report");
  });

  it("rejects reports without a vulnerabilities object", () => {
    const result = runAudit(JSON.stringify({ metadata: {} }));

    expect(result.status).toBe(2);
    expect(result.stderr).toContain("missing vulnerabilities object");
  });

  it("rejects reports containing invalid vulnerability entries", () => {
    const result = runAudit(
      JSON.stringify({
        vulnerabilities: {
          "unknown-package": { severity: "unclassified" },
        },
      }),
    );

    expect(result.status).toBe(2);
    expect(result.stderr).toContain("missing or unknown severity");
  });

  it("reports npm audit execution errors", () => {
    const result = runAudit(
      JSON.stringify({
        error: { code: "ENOAUDIT", summary: "Audit endpoint unavailable" },
        vulnerabilities: {},
      }),
    );

    expect(result.status).toBe(2);
    expect(result.stderr).toContain("Audit endpoint unavailable");
  });
});
