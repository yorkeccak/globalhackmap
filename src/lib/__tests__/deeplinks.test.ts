import { describe, expect, it } from "vitest";

import { pqcMigrationPrompt } from "@/lib/deeplinks";

describe("pqcMigrationPrompt", () => {
  it("stays local and read-only until confirmed, with no em dashes", () => {
    const prompt = pqcMigrationPrompt();
    expect(prompt).not.toContain("—");
    expect(prompt).toContain("Work locally");
    expect(prompt).toContain("do not upload any code");
    expect(prompt).toContain("do not modify files until I confirm");
  });

  it("covers CBOM, RSA, 256-bit ECC, hybrid X25519MLKEM768, and official timelines", () => {
    const prompt = pqcMigrationPrompt();
    expect(prompt).toContain("Cryptographic Bill of Materials (CBOM)");
    expect(prompt).toContain("P-256");
    expect(prompt).toContain("X25519");
    expect(prompt).toContain("Ed25519");
    expect(prompt).toContain("AES-256");
    expect(prompt).toContain("Harvest Now, Decrypt Later");
    expect(prompt).toContain("X25519MLKEM768");
    expect(prompt).toContain("1,216 bytes");
    expect(prompt).toContain("NIST IR 8547");
    expect(prompt).toContain("NSA CNSA 2.0");
    expect(prompt).toContain("LMS/XMSS");
    expect(prompt).toContain("SLH-DSA");
  });
});
