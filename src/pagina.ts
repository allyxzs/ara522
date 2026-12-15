// UI-objeto: caderneta de poupança — capa verde com filete dourado, extrato
// pautado com colunas de débito/crédito/saldo e carimbo da agência local.
// Sem CDN, sem fonte externa.
export const PAGINA_HTML = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 522 — Finanças Pessoais · Caderneta</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#3c4a3a;background-image:radial-gradient(#33402f 1px,transparent 1px);background-size:22px 22px;font-family:Georgia,'Times New Roman',serif;color:#1d3a2a;padding:28px 12px}
.caderneta{max-width:900px;margin:0 auto;background:#f6f8ec;border-radius:10px;overflow:hidden;box-shadow:0 20px 44px rgba(10,25,15,.55);border:1px solid #c9d4ae}
.capa{background:linear-gradient(135deg,#1e5631,#2e6b46);color:#f2e8c9;padding:26px 36px;border-bottom:4px double #c9a227;position:relative}
.capa h1{margin:0;font-size:32px;letter-spacing:3px;text-transform:uppercase}
.capa p{margin:6px 0 0;font-style:italic;color:#d9e4c8}
.numero{position:absolute;right:36px;top:26px;border:1px solid #c9a227;padding:6px 12px;border-radius:4px;letter-spacing:2px}
.extrato{padding:24px 36px 8px;background-image:repeating-linear-gradient(transparent,transparent 31px,#dfe8cc 32px)}
table{width:100%;border-collapse:collapse}
th{font-variant:small-caps;letter-spacing:1px;text-align:left;border-bottom:2px solid #1d3a2a;padding:6px 8px}
td{padding:7px 8px;border-bottom:1px dotted #a9bc8e;font-variant-numeric:tabular-nums}
.num{text-align:right}.credito{color:#1e7a3c}.debito{color:#a33b2e}
.saldo-linha{font-weight:bold;border-top:3px double #1d3a2a}
.carimbo{display:inline-block;transform:rotate(-6deg);border:3px double #2e6b46;color:#2e6b46;padding:5px 14px;border-radius:6px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;margin:16px 0 4px}
.secao{padding:8px 36px}
.barra{height:12px;background:#dfe8cc;border-radius:6px;overflow:hidden;min-width:160px}
.barra i{display:block;height:100%;background:#b07d2b}
form{display:flex;gap:10px;flex-wrap:wrap;align-items:end;padding:8px 36px 4px}
label{font-size:13px;display:flex;flex-direction:column;gap:4px}
input{font-family:inherit;font-size:16px;padding:7px 9px;border:1px solid #a9bc8e;border-radius:6px;background:#fffef4;width:140px}
button{font-family:inherit;background:#1e5631;color:#f2e8c9;border:0;padding:10px 18px;border-radius:6px;cursor:pointer;font-size:15px}
#resultado{font-weight:bold;font-size:17px;padding:0 36px}
.ressalva{margin:18px 36px 28px;border:2px dashed #a33b2e;background:#fdf3ec;padding:12px 16px;border-radius:8px;color:#5c2a20}
@media(max-width:640px){.capa,.extrato,.secao{padding-left:18px;padding-right:18px}.numero{position:static;display:inline-block;margin-top:10px}}
</style></head><body>
<div class="caderneta">
<header class="capa">
<h1>Caderneta</h1>
<p>ARA 522 — Finanças Pessoais · orçamento, metas e simulação hipotética, só nesta máquina</p>
<div class="numero">Conta local nº 522</div>
<p style="margin-top:14px">Titular: <strong id="titular">…</strong> · mês de referência 2026-12 · dados fictícios de exemplo</p>
</header>

<div class="extrato">
<h2>Extrato do mês</h2>
<table><thead><tr><th>Histórico</th><th class="num">Crédito</th><th class="num">Débito</th></tr></thead>
<tbody id="corpo-extrato"></tbody></table>
<span class="carimbo">Conferido · agência 522</span>
<p id="taxa"></p>
</div>

<div class="secao">
<h2>Metas guardadas</h2>
<table><thead><tr><th>Meta</th><th>Progresso</th><th></th><th class="num">Faltam</th><th class="num">Meses</th></tr></thead>
<tbody id="corpo-metas"></tbody></table>
<p id="regra"></p>
</div>

<h2 class="secao" style="margin-bottom:0">Simular juros compostos (hipotético)</h2>
<form id="form-sim">
<label>Valor inicial (R$)<input id="principal" type="number" step="0.01" value="10000" required></label>
<label>Aporte/mês (R$)<input id="aporte" type="number" step="0.01" value="1000" required></label>
<label>Taxa (% a.a.)<input id="taxa-sim" type="number" step="0.1" value="10" required></label>
<label>Meses<input id="meses" type="number" step="1" value="12" required></label>
<button type="submit">Simular</button>
</form>
<p id="resultado" aria-live="polite"></p>

<div class="ressalva"><strong>Ressalva:</strong> <span id="ressalva"></span></div>
</div>
<script>
function brl(v){return 'R$ '+v.toFixed(2).replace('.',',').replace(/\\B(?=(\\d{3})+(?!\\d))/g,'.')}
fetch('/api/demo').then(function(r){return r.json()}).then(function(d){
  var r=d.resumo;
  document.getElementById('titular').textContent=r.titular;
  var linhas=d.carteira.transacoes.map(function(t){
    return '<tr><td>'+t.data+' · '+t.descricao+' <small>('+t.categoria+')</small></td>'+
      '<td class="num credito">'+(t.tipo==='receita'?brl(t.valor):'')+'</td>'+
      '<td class="num debito">'+(t.tipo==='despesa'?brl(t.valor):'')+'</td></tr>';
  }).join('');
  linhas+='<tr class="saldo-linha"><td>Saldo do mês</td><td class="num" colspan="2">'+brl(r.saldo)+'</td></tr>';
  document.getElementById('corpo-extrato').innerHTML=linhas;
  document.getElementById('taxa').textContent='Receitas '+brl(r.receitas)+' · despesas '+brl(r.despesas)+' · taxa de poupança '+r.taxaPoupanca.toFixed(1).replace('.',',')+'% da receita.';
  document.getElementById('corpo-metas').innerHTML=r.metas.map(function(m){
    return '<tr><td>'+m.nome+'<br><small>'+brl(m.guardado)+' de '+brl(m.alvo)+'</small></td>'+
      '<td>'+m.progresso.toFixed(1).replace('.',',')+'%</td>'+
      '<td><div class="barra"><i style="width:'+m.progresso+'%"></i></div></td>'+
      '<td class="num">'+brl(m.falta)+'</td><td class="num">'+m.meses+'</td></tr>';
  }).join('');
  document.getElementById('regra').textContent='Regra 50/30/20 (referência): necessidades '+r.grupos.necessidades.percentualDaReceita.toFixed(1).replace('.',',')+'% · desejos '+r.grupos.desejos.percentualDaReceita.toFixed(1).replace('.',',')+'% · poupança '+r.grupos.poupanca.percentualDaReceita.toFixed(1).replace('.',',')+'% da receita.';
  document.getElementById('ressalva').textContent=r.ressalva;
});
document.getElementById('form-sim').addEventListener('submit',function(ev){
  ev.preventDefault();
  fetch('/api/simular',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
    principal:parseFloat(document.getElementById('principal').value),
    aporteMensal:parseFloat(document.getElementById('aporte').value),
    taxaAnual:parseFloat(document.getElementById('taxa-sim').value),
    meses:parseInt(document.getElementById('meses').value,10)})})
  .then(function(r){return r.json()}).then(function(d){
    document.getElementById('resultado').textContent=d.erro?d.erro:
      'Montante hipotético: '+brl(d.montante)+' (investido '+brl(d.totalInvestido)+', juros '+brl(d.juros)+'). Sem garantia de rentabilidade.';
  });
});
</script></body></html>
`;
