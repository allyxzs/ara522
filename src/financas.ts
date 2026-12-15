// ARA 522 — Finanças Pessoais. Núcleo local e determinístico: orçamento,
// metas e simulação hipotética de juros compostos com números informados
// pela própria pessoa. Não é recomendação de investimento, não busca cotação
// e não promete rentabilidade.

export type Grupo = "necessidades" | "desejos" | "poupanca";

export interface Transacao {
  data: string;
  descricao: string;
  categoria: string;
  grupo: Grupo;
  tipo: "receita" | "despesa";
  valor: number;
}

export interface Meta {
  nome: string;
  alvo: number;
  guardado: number;
  aporteMensal: number;
}

export interface Carteira {
  titular: string;
  transacoes: Transacao[];
  metas: Meta[];
}

export interface MetaResumo extends Meta {
  falta: number;
  progresso: number; // percentual 0..100
  meses: number | null; // null quando aporte <= 0 e ainda falta
}

export interface Resumo {
  titular: string;
  receitas: number;
  despesas: number;
  saldo: number;
  taxaPoupanca: number; // saldo/receitas, percentual
  porCategoria: { categoria: string; total: number; percentualDasDespesas: number }[];
  grupos: Record<Grupo, { total: number; percentualDaReceita: number; referencia: number }>;
  metas: MetaResumo[];
  ressalva: string;
}

export const RESSALVA =
  "Organização pessoal apenas: não é recomendação de investimento. Simulações são hipotéticas, com taxa informada por você, sem garantia de rentabilidade.";

const r2 = (v: number): number => Math.round(v * 100) / 100;
const r1 = (v: number): number => Math.round(v * 10) / 10;

export function resumirMeta(m: Meta): MetaResumo {
  const falta = r2(Math.max(0, m.alvo - m.guardado));
  const progresso = m.alvo > 0 ? r1(Math.min(100, (m.guardado / m.alvo) * 100)) : 100;
  const meses = falta === 0 ? 0 : m.aporteMensal > 0 ? Math.ceil(falta / m.aporteMensal) : null;
  return { ...m, falta, progresso, meses };
}

/** Meses para atingir a meta com aporte mensal fixo (sem juros). */
export function mesesParaMeta(alvo: number, guardado: number, aporteMensal: number): number | null {
  return resumirMeta({ nome: "", alvo, guardado, aporteMensal }).meses;
}

export interface Simulacao {
  principal: number;
  aporteMensal: number;
  taxaAnual: number; // percentual ao ano, hipotético
  meses: number;
  totalInvestido: number;
  montante: number;
  juros: number;
}

/**
 * Juros compostos hipotéticos: taxa mensal = (1+taxaAnual)^(1/12)-1;
 * montante = P(1+i)^n + aporte·((1+i)^n−1)/i (aporte no fim de cada mês).
 */
export function simular(principal: number, aporteMensal: number, taxaAnual: number, meses: number): Simulacao {
  if (principal < 0 || aporteMensal < 0 || meses < 0 || !Number.isInteger(meses)) {
    throw new Error("principal, aporte e meses precisam ser não negativos (meses inteiro)");
  }
  if (taxaAnual <= -100) throw new Error("taxa anual precisa ser maior que -100%");
  const i = Math.pow(1 + taxaAnual / 100, 1 / 12) - 1;
  const fator = Math.pow(1 + i, meses);
  const montante = i === 0 ? principal + aporteMensal * meses : principal * fator + (aporteMensal * (fator - 1)) / i;
  const totalInvestido = principal + aporteMensal * meses;
  return {
    principal,
    aporteMensal,
    taxaAnual,
    meses,
    totalInvestido: r2(totalInvestido),
    montante: r2(montante),
    juros: r2(montante - totalInvestido),
  };
}

export function analisar(c: Carteira): Resumo {
  let receitas = 0;
  let despesas = 0;
  const categorias = new Map<string, number>();
  const grupos: Record<Grupo, number> = { necessidades: 0, desejos: 0, poupanca: 0 };
  for (const t of c.transacoes) {
    if (t.valor < 0) throw new Error(`valor negativo em "${t.descricao}" — use tipo receita/despesa`);
    if (t.tipo === "receita") {
      receitas += t.valor;
    } else {
      despesas += t.valor;
      categorias.set(t.categoria, (categorias.get(t.categoria) ?? 0) + t.valor);
      if (!(t.grupo in grupos)) throw new Error(`grupo desconhecido: ${t.grupo}`);
      grupos[t.grupo] += t.valor;
    }
  }
  const saldo = receitas - despesas;
  const porCategoria = [...categorias.entries()]
    .map(([categoria, total]) => ({
      categoria,
      total: r2(total),
      percentualDasDespesas: despesas > 0 ? r1((total / despesas) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total || a.categoria.localeCompare(b.categoria));
  const referencia: Record<Grupo, number> = { necessidades: 50, desejos: 30, poupanca: 20 };
  const gruposResumo = Object.fromEntries(
    (Object.keys(grupos) as Grupo[]).map((g) => [
      g,
      {
        total: r2(grupos[g]),
        percentualDaReceita: receitas > 0 ? r1((grupos[g] / receitas) * 100) : 0,
        referencia: referencia[g],
      },
    ]),
  ) as Resumo["grupos"];
  return {
    titular: c.titular,
    receitas: r2(receitas),
    despesas: r2(despesas),
    saldo: r2(saldo),
    taxaPoupanca: receitas > 0 ? r1((saldo / receitas) * 100) : 0,
    porCategoria,
    grupos: gruposResumo,
    metas: c.metas.map(resumirMeta),
    ressalva: RESSALVA,
  };
}

export const brl = (v: number): string =>
  "R$ " + v.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
