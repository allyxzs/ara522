import { test } from "node:test";
import assert from "node:assert/strict";
import { rodarDemo } from "../src/demo.ts";
import { graficoSVG } from "../src/grafico.ts";

test("demo determinística com valores conferidos", () => {
  const a = rodarDemo();
  assert.equal(a, rodarDemo());
  for (const trecho of ["saldo R$ 2.530,00", "taxa de poupança 29,8%", "12 meses a R$ 1.500,00/mês", "montante R$ 23.540,54", "não é recomendação de investimento"]) {
    assert.ok(a.includes(trecho), `demo sem ${trecho}`);
  }
});

test("gráfico determinístico", () => {
  const g = graficoSVG();
  assert.equal(g, graficoSVG());
  assert.ok(g.includes("Moradia") && g.includes("36,9%") && g.includes("40,0%"));
});
