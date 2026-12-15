// ARA 522 — Finanças Pessoais: caderneta local de orçamento e metas.
import { readFileSync } from "node:fs";
import { analisar, brl, mesesParaMeta, simular, type Carteira } from "./financas.ts";
import { rodarDemo } from "./demo.ts";
import { graficoSVG } from "./grafico.ts";
import { servir } from "./servidor.ts";

export const VERSAO = "1.0.0";

const USO = `ARA 522 — Finanças Pessoais (local e privado)
Uso:
  ara522 demo                                   demonstração determinística offline
  ara522 analisar arquivo.json                  resume uma carteira JSON (exemplo/financas.json)
  ara522 simular <inicial> <aporte/mês> <taxa% a.a.> <meses>
                                                juros compostos hipotéticos
  ara522 meta <alvo> <guardado> <aporte/mês>    meses até a meta (sem juros)
  ara522 grafico                                gráfico SVG no stdout
  ara522 serve                                  interface web em http://127.0.0.1:5220
  ara522 --version | --help
Ressalva: não é recomendação de investimento.
`;

function numero(v: string | undefined, nome: string): number {
  const n = Number(v);
  if (v === undefined || Number.isNaN(n)) throw new Error(`${nome} precisa ser número (recebido: ${v})`);
  return n;
}

export function executar(args: string[]): void {
  const [comando, ...resto] = args;
  switch (comando) {
    case undefined:
    case "--help":
    case "-h":
    case "help":
      process.stdout.write(USO);
      break;
    case "--version":
    case "version":
      console.log("ara522", VERSAO);
      break;
    case "demo":
      process.stdout.write(rodarDemo());
      break;
    case "grafico":
      process.stdout.write(graficoSVG());
      break;
    case "analisar": {
      if (!resto[0]) throw new Error("uso: ara522 analisar arquivo.json");
      const carteira = JSON.parse(readFileSync(resto[0], "utf-8")) as Carteira;
      console.log(JSON.stringify(analisar(carteira), null, 2));
      break;
    }
    case "simular": {
      const s = simular(numero(resto[0], "inicial"), numero(resto[1], "aporte"), numero(resto[2], "taxa"), numero(resto[3], "meses"));
      console.log(
        `Hipotético: ${brl(s.principal)} + ${brl(s.aporteMensal)}/mês a ${s.taxaAnual}% a.a. por ${s.meses} meses → montante ${brl(s.montante)} (investido ${brl(s.totalInvestido)}, juros ${brl(s.juros)}). Não é recomendação de investimento.`,
      );
      break;
    }
    case "meta": {
      const meses = mesesParaMeta(numero(resto[0], "alvo"), numero(resto[1], "guardado"), numero(resto[2], "aporte"));
      console.log(meses === null ? "Sem aporte mensal, a meta não avança." : `Faltam ${meses} meses de aporte para atingir a meta (sem juros).`);
      break;
    }
    case "serve":
      servir();
      break;
    default:
      process.stdout.write(USO);
      process.exitCode = 2;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    executar(process.argv.slice(2));
  } catch (e) {
    console.error("erro:", e instanceof Error ? e.message : e);
    process.exit(1);
  }
}
