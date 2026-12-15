import { createServer, type Server } from "node:http";
import { analisar, simular, type Carteira } from "./financas.ts";
import { carteiraDemo } from "./demo.ts";
import { PAGINA_HTML } from "./pagina.ts";

export const PORTA = 5220;

function json(res: import("node:http").ServerResponse, status: number, valor: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(valor));
}

async function lerCorpo(req: import("node:http").IncomingMessage): Promise<unknown> {
  const partes: Buffer[] = [];
  for await (const parte of req) partes.push(parte as Buffer);
  return JSON.parse(Buffer.concat(partes).toString("utf-8"));
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      if (req.method === "GET" && url.pathname === "/") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(PAGINA_HTML);
      } else if (req.method === "GET" && url.pathname === "/api/health") {
        json(res, 200, { ok: true, agente: "ara522", porta: PORTA });
      } else if (req.method === "GET" && url.pathname === "/api/demo") {
        const carteira = carteiraDemo();
        json(res, 200, { carteira, resumo: analisar(carteira) });
      } else if (req.method === "POST" && url.pathname === "/api/analisar") {
        const carteira = (await lerCorpo(req)) as Carteira;
        json(res, 200, analisar(carteira));
      } else if (req.method === "POST" && url.pathname === "/api/simular") {
        const c = (await lerCorpo(req)) as { principal: number; aporteMensal: number; taxaAnual: number; meses: number };
        json(res, 200, simular(c.principal, c.aporteMensal, c.taxaAnual, c.meses));
      } else {
        json(res, 404, { erro: "rota não encontrada" });
      }
    } catch (e) {
      json(res, 400, { erro: e instanceof Error ? e.message : "erro inesperado" });
    }
  });
}

export function servir(): void {
  criarServidor().listen(PORTA, "127.0.0.1", () => {
    console.log(`ARA 522 em http://127.0.0.1:${PORTA} (só localhost; Ctrl+C para parar)`);
  });
}
