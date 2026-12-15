import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const bin = new URL("../bin/ara522", import.meta.url).pathname;

test("CLI --version, demo e meta", () => {
  assert.match(execFileSync(bin, ["--version"], { encoding: "utf-8" }), /ara522 1\.0\.0/);
  assert.match(execFileSync(bin, ["demo"], { encoding: "utf-8" }), /Finanças Pessoais/);
  assert.match(execFileSync(bin, ["meta", "30000", "12000", "1500"], { encoding: "utf-8" }), /12 meses/);
  assert.match(execFileSync(bin, ["grafico"], { encoding: "utf-8" }), /<svg/);
});
