import { analisar, brl, simular, type Carteira } from "./financas.ts";

// Dados fictícios e fixos da demo (offline, determinística).
export function carteiraDemo(): Carteira {
  return {
    titular: "Titular de exemplo",
    transacoes: [
      { data: "2026-12-05", descricao: "Salário", categoria: "Trabalho", grupo: "necessidades", tipo: "receita", valor: 8500 },
      { data: "2026-12-10", descricao: "Aluguel", categoria: "Moradia", grupo: "necessidades", tipo: "despesa", valor: 2200 },
      { data: "2026-12-08", descricao: "Mercado do mês", categoria: "Alimentação", grupo: "necessidades", tipo: "despesa", valor: 1100 },
      { data: "2026-12-09", descricao: "Transporte", categoria: "Transporte", grupo: "necessidades", tipo: "despesa", valor: 450 },
      { data: "2026-12-12", descricao: "Cinema e jantar", categoria: "Lazer", grupo: "desejos", tipo: "despesa", valor: 600 },
      { data: "2026-12-06", descricao: "Assinaturas", categoria: "Assinaturas", grupo: "desejos", tipo: "despesa", valor: 120 },
      { data: "2026-12-05", descricao: "Reserva de emergência", categoria: "Poupança", grupo: "poupanca", tipo: "despesa", valor: 1500 },
    ],
    metas: [
      { nome: "Reserva de emergência", alvo: 30000, guardado: 12000, aporteMensal: 1500 },
      { nome: "Viagem", alvo: 8000, guardado: 2400, aporteMensal: 700 },
    ],
  };
}

export function rodarDemo(): string {
  const r = analisar(carteiraDemo());
  const s = simular(10000, 1000, 10, 12);
  const linhas: string[] = [
    "ARA 522 — Finanças Pessoais (demo local, dados fictícios)",
    `Titular: ${r.titular} · mês de referência 2026-12`,
    `Receitas ${brl(r.receitas)} · despesas ${brl(r.despesas)} · saldo ${brl(r.saldo)} · taxa de poupança ${r.taxaPoupanca.toFixed(1).replace(".", ",")}%`,
    "Despesas por categoria:",
    ...r.porCategoria.map((c) => `  ${c.categoria.padEnd(14)} ${brl(c.total).padStart(12)} · ${c.percentualDasDespesas.toFixed(1).replace(".", ",")}% das despesas`),
    "Regra 50/30/20 (referência, não obrigação):",
    `  necessidades ${r.grupos.necessidades.percentualDaReceita.toFixed(1).replace(".", ",")}% da receita (ref. 50%)`,
    `  desejos      ${r.grupos.desejos.percentualDaReceita.toFixed(1).replace(".", ",")}% da receita (ref. 30%)`,
    `  poupança     ${r.grupos.poupanca.percentualDaReceita.toFixed(1).replace(".", ",")}% da receita (ref. 20%)`,
    "Metas:",
    ...r.metas.map((m) => `  ${m.nome}: ${brl(m.guardado)} de ${brl(m.alvo)} (${m.progresso.toFixed(1).replace(".", ",")}%) · faltam ${brl(m.falta)} · ${m.meses} meses a ${brl(m.aporteMensal)}/mês`),
    `Simulação hipotética: ${brl(s.principal)} + ${brl(s.aporteMensal)}/mês a ${s.taxaAnual}% a.a. por ${s.meses} meses → montante ${brl(s.montante)} (investido ${brl(s.totalInvestido)}, juros ${brl(s.juros)})`,
    `Ressalva: ${r.ressalva}`,
  ];
  return linhas.join("\n") + "\n";
}
