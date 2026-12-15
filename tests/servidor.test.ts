import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco === "object");
  base = `http://127.0.0.1:${endereco.port}`;
});
after(() => servidor.close());

test("health e demo", async () => {
  const health = await (await fetch(`${base}/api/health`)).json();
  assert.deepEqual(health, { ok: true, agente: "ara522", porta: 5220 });
  const demo = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(demo.resumo.saldo, 2530);
  assert.equal(demo.carteira.transacoes.length, 7);
});

test("página é a caderneta", async () => {
  const html = await (await fetch(`${base}/`)).text();
  assert.ok(html.includes("Caderneta") && html.includes("Extrato do mês") && html.includes("carimbo"));
});

test("POST /api/simular", async () => {
  const r = await fetch(`${base}/api/simular`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ principal: 10000, aporteMensal: 1000, taxaAnual: 10, meses: 12 }),
  });
  const s = await r.json();
  assert.equal(s.montante, 23540.54);
});
