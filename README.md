# ARA 522 — Finanças Pessoais

![Demonstração do ARA 522](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo do ARA 522">

**Sua caderneta de poupança local: orçamento do mês, metas com prazo e simulação hipotética — sem nuvem e sem palpite de investimento.**

> ⚠️ **Ressalva importante:** o ARA 522 é uma ferramenta de **organização pessoal**. Ele **não é recomendação de investimento**, não busca cotação, não indica produto financeiro e não promete rentabilidade. A simulação de juros compostos usa a taxa hipotética que você informar — é conta, não promessa.

Família ARA 5xx (Agentes de Domínio). Local e privado: roda em `127.0.0.1:5220`, TypeScript com tipos erasáveis no Node 22+ (type stripping nativo), zero dependências, sem CDN e sem mandar dado algum para fora da máquina. Não há integração com banco, corretora ou IA — os números são os que você digita ou coloca no arquivo JSON.

## O que faz

- **Orçamento do mês** — receitas, despesas, saldo e taxa de poupança (saldo ÷ receitas), com despesas agrupadas por categoria e percentual de cada uma.
- **Regra 50/30/20 como referência** — cada despesa declara seu grupo (`necessidades`, `desejos` ou `poupanca`); o agente mostra quanto da receita cada grupo consumiu, ao lado da referência 50/30/20 (referência, não obrigação).
- **Metas** — alvo, guardado e aporte mensal viram progresso percentual, quanto falta e em quantos meses a meta fecha (sem juros).
- **Simulação hipotética de juros compostos** — valor inicial + aporte mensal a uma taxa anual informada por você: montante, total investido e juros, com taxa mensal equivalente `(1+taxa)^(1/12)−1`.
- **Interface web** em forma de caderneta de poupança: capa verde com filete dourado, extrato pautado com crédito/débito, carimbo de conferido e formulário de simulação chamando a API local.
- **Gráfico SVG** gerado pelo próprio código (comando `grafico`), determinístico byte a byte.

## Exemplo conferido (demo)

`./bin/ara522 demo` usa dados fictícios fixos (mês de referência 2026-12) e imprime, entre outras linhas:

```text
Receitas R$ 8.500,00 · despesas R$ 5.970,00 · saldo R$ 2.530,00 · taxa de poupança 29,8%
  Moradia         R$ 2.200,00 · 36,9% das despesas
  necessidades 44,1% da receita (ref. 50%)
  desejos      8,5% da receita (ref. 30%)
  poupança     17,6% da receita (ref. 20%)
  Reserva de emergência: R$ 12.000,00 de R$ 30.000,00 (40,0%) · faltam R$ 18.000,00 · 12 meses a R$ 1.500,00/mês
Simulação hipotética: R$ 10.000,00 + R$ 1.000,00/mês a 10% a.a. por 12 meses → montante R$ 23.540,54 (investido R$ 22.000,00, juros R$ 1.540,54)
```

Repare: guardar para a reserva entra como despesa do grupo `poupanca` (saiu da conta corrente, foi para a meta) — por isso as despesas da demo somam R$ 5.970,00 incluindo os R$ 1.500,00 da reserva.

![Caderneta do ARA 522](assets/print.png)

![Gráfico gerado pelo próprio ARA 522](assets/grafico.svg)

## Como rodar

Requer Node 22.18+ (zero dependências, sem build).

```bash
./bin/ara522 demo                              # demonstração determinística offline
./bin/ara522 analisar exemplo/financas.json    # resume sua carteira JSON
./bin/ara522 simular 10000 1000 10 12          # montante hipotético R$ 23.540,54
./bin/ara522 meta 30000 12000 1500             # faltam 12 meses de aporte
./bin/ara522 grafico > assets/grafico.svg      # regenera o gráfico
./bin/ara522 serve                             # http://127.0.0.1:5220
./bin/ara522 --version
```

O formato do arquivo está em [`exemplo/financas.json`](exemplo/financas.json): `titular`, `transacoes[]` (`data`, `descricao`, `categoria`, `grupo`, `tipo` receita/despesa, `valor`) e `metas[]` (`nome`, `alvo`, `guardado`, `aporteMensal`).

## Interface web e API JSON

`./bin/ara522 serve` sobe só em localhost (`127.0.0.1:5220`):

| Rota | O que devolve |
|---|---|
| `GET /` | caderneta com extrato pautado e carimbo |
| `GET /api/health` | `{"ok":true,"agente":"ara522","porta":5220}` |
| `GET /api/demo` | carteira e resumo JSON da demo |
| `POST /api/analisar` | carteira JSON → resumo (saldo, categorias, 50/30/20, metas) |
| `POST /api/simular` | `{"principal":10000,"aporteMensal":1000,"taxaAnual":10,"meses":12}` → montante hipotético |

## Testes

```bash
make test    # node --test tests/*.test.ts
make check   # testes + gráfico com diff byte a byte + demo
make assets  # regenera print.png e demo.gif (Python + PIL)
```

Os testes cobrem o resumo da demo (saldo R$ 2.530,00, taxa 29,8%), a regra 50/30/20, metas (40,0% em 12 meses; 30,0% em 8), juros compostos (R$ 23.540,54), formatação em reais, demo e gráfico determinísticos, servidor (`/api/health`, `/api/demo`, `/api/simular`, página) e CLI. O CI (`.github/workflows/ci.yml`, ubuntu-24.04) roda testes, demo, gráfico com diff e os comandos `analisar`/`simular`/`meta`.

## Privacidade

Tudo local: nenhum dado financeiro sai da máquina, não há conta, telemetria nem rede externa. O servidor escuta apenas em `127.0.0.1`. Seus arquivos JSON ficam onde você os guardar — proteja-os como protegeria a caderneta de papel.

## Licença

MIT — veja [LICENSE](LICENSE). Copyright (c) 2026 allyxzs.
