import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, brl, mesesParaMeta, simular } from "../src/financas.ts";
import { carteiraDemo } from "../src/demo.ts";

test("resumo da demo: receitas, despesas, saldo e taxa", () => {
  const r = analisar(carteiraDemo());
  assert.equal(r.receitas, 8500);
  assert.equal(r.despesas, 5970);
  assert.equal(r.saldo, 2530);
  assert.equal(r.taxaPoupanca, 29.8);
  assert.equal(r.porCategoria[0].categoria, "Moradia");
  assert.equal(r.porCategoria[0].percentualDasDespesas, 36.9);
});

test("regra 50/30/20 da demo", () => {
  const r = analisar(carteiraDemo());
  assert.equal(r.grupos.necessidades.percentualDaReceita, 44.1);
  assert.equal(r.grupos.desejos.percentualDaReceita, 8.5);
  assert.equal(r.grupos.poupanca.percentualDaReceita, 17.6);
  assert.match(r.ressalva, /não é recomendação de investimento/);
});

test("metas: progresso e meses", () => {
  const r = analisar(carteiraDemo());
  assert.deepEqual(
    r.metas.map((m) => [m.progresso, m.meses]),
    [
      [40, 12],
      [30, 8],
    ],
  );
  assert.equal(mesesParaMeta(1000, 1000, 100), 0);
  assert.equal(mesesParaMeta(1000, 0, 0), null);
  assert.equal(mesesParaMeta(1000, 100, 300), 3);
});

test("juros compostos hipotéticos", () => {
  const s = simular(10000, 1000, 10, 12);
  assert.equal(s.montante, 23540.54);
  assert.equal(s.totalInvestido, 22000);
  assert.equal(s.juros, 1540.54);
  const semJuros = simular(1000, 100, 0, 10);
  assert.equal(semJuros.montante, 2000);
  assert.throws(() => simular(-1, 0, 10, 12));
});

test("formatação em reais", () => {
  assert.equal(brl(8500), "R$ 8.500,00");
  assert.equal(brl(1234567.89), "R$ 1.234.567,89");
});
