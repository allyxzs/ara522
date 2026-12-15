import { analisar } from "./financas.ts";
import { carteiraDemo } from "./demo.ts";

// Gráfico determinístico gerado pelo próprio código: despesas por categoria
// e progresso das metas da demo.
export function graficoSVG(): string {
  const r = analisar(carteiraDemo());
  const maior = Math.max(...r.porCategoria.map((c) => c.total));
  const partes: string[] = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="820" height="460" viewBox="0 0 820 460" role="img" aria-label="Orçamento da demo do ARA 522">',
    '<rect width="820" height="460" fill="#eef3e4"/>',
    '<text x="40" y="48" font-family="Georgia,serif" font-size="26" fill="#1d3a2a">ARA 522 — Finanças Pessoais</text>',
    '<text x="40" y="74" font-family="Georgia,serif" font-size="14" fill="#4c6653">Despesas por categoria · dados fictícios da demo</text>',
  ];
  let y = 104;
  for (const c of r.porCategoria) {
    const largura = Math.round((c.total / maior) * 400);
    partes.push(`<text x="40" y="${y + 14}" font-family="Georgia,serif" font-size="15" fill="#1d3a2a">${c.categoria}</text>`);
    partes.push(`<rect x="220" y="${y}" width="400" height="16" rx="4" fill="#d9e4c8"/>`);
    partes.push(`<rect x="220" y="${y}" width="${largura}" height="16" rx="4" fill="#2e6b46"/>`);
    partes.push(`<text x="635" y="${y + 14}" font-family="Georgia,serif" font-size="13" fill="#1d3a2a">${c.percentualDasDespesas.toFixed(1).replace(".", ",")}%</text>`);
    y += 34;
  }
  y += 16;
  partes.push(`<text x="40" y="${y}" font-family="Georgia,serif" font-size="17" fill="#1d3a2a">Progresso das metas</text>`);
  y += 14;
  for (const m of r.metas) {
    const largura = Math.round((m.progresso / 100) * 400);
    partes.push(`<text x="40" y="${y + 14}" font-family="Georgia,serif" font-size="15" fill="#1d3a2a">${m.nome}</text>`);
    partes.push(`<rect x="220" y="${y}" width="400" height="16" rx="8" fill="#d9e4c8"/>`);
    partes.push(`<rect x="220" y="${y}" width="${largura}" height="16" rx="8" fill="#b07d2b"/>`);
    partes.push(`<text x="635" y="${y + 14}" font-family="Georgia,serif" font-size="13" fill="#1d3a2a">${m.progresso.toFixed(1).replace(".", ",")}% · ${m.meses} meses</text>`);
    y += 34;
  }
  partes.push('<text x="40" y="440" font-family="Georgia,serif" font-size="12" fill="#6b7d5c">Não é recomendação de investimento. Gráfico gerado pelo próprio ARA 522 (comando grafico).</text>');
  partes.push("</svg>");
  return partes.join("\n") + "\n";
}
