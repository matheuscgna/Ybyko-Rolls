/* ============================================================
   ESTATISTICA.JS
   Responsabilidade: calcular e exibir estatísticas do usuário.
   Depende de: auth.js, navbar.js
============================================================ */

import { exigirLogin, getUsuarioLogado } from './auth.js';
import { inicializarNavbar }             from './navbar.js';
import { registrarLog }  from './auditoria.js';
import { registrarAcessoPagina } from './auditoria.js';

// ── RENDERIZAÇÃO ──────────────────────────────────────────────

function renderizarEstatisticas(minhas) {
    const cards = document.getElementById('stats-cards');

    if (minhas.length === 0) {
        cards.innerHTML = `<div class="vazio" style="grid-column:1/-1"><span class="vazio-icon">📊</span><p>Faça rolagens para ver estatísticas</p></div>`;
        document.getElementById('grafico-dados').innerHTML = '<div class="vazio"><p>Sem dados</p></div>';
        document.getElementById('grafico-dist').innerHTML  = '<div class="vazio"><p>Sem dados</p></div>';
        return;
    }

    // Cálculos — mesma lógica de antes, agora sobre dados do servidor
    const totais   = minhas.map(r => r.total);
    const soma     = totais.reduce((a, b) => a + b, 0);
    const media    = soma / totais.length;
    const maximo   = Math.max(...totais);
    const minimo   = Math.min(...totais);
    const criticos = minhas.filter(r => r.resultados.some(v => v === r.faces)).length;

    cards.innerHTML = [
        { label: 'Total de Rolagens', valor: minhas.length,    sub: 'realizadas'  },
        { label: 'Média',             valor: media.toFixed(1), sub: 'média geral' },
        { label: 'Maior Resultado',   valor: maximo,           sub: 'valor máximo'},
        { label: 'Menor Resultado',   valor: minimo,           sub: 'valor mínimo'},
        { label: 'Críticos',          valor: criticos,         sub: 'face máxima' },
    ].map(s => `<div class="stat-card">
    <div class="stat-label">${s.label}</div>
    <div class="stat-valor">${s.valor}</div>
    <div class="stat-sub">${s.sub}</div>
  </div>`).join('');

    // Gráfico de uso por tipo de dado
    const uso      = {};
    minhas.forEach(r => { const k = 'd' + r.faces; uso[k] = (uso[k] || 0) + 1; });
    const usoPares = Object.entries(uso).sort((a, b) => b[1] - a[1]);
    const maxUso   = usoPares[0][1];

    document.getElementById('grafico-dados').innerHTML = usoPares.map(([nome, n]) => `
    <div class="barra-linha">
      <span class="barra-label">${nome}</span>
      <div class="barra-trilho">
        <div class="barra-fill verde" style="width:${Math.round(n / maxUso * 100)}%"></div>
      </div>
      <span class="barra-valor">${n}</span>
    </div>`).join('');

    // Gráfico de distribuição de resultados
    const faixas      = {};
    minhas.forEach(r => { const f = Math.floor(r.total / 5) * 5; faixas[f] = (faixas[f] || 0) + 1; });
    const faixasPares = Object.entries(faixas).sort((a, b) => +a[0] - +b[0]);
    const maxF        = Math.max(...faixasPares.map(e => e[1]));

    document.getElementById('grafico-dist').innerHTML = `
    <div style="display:flex;align-items:flex-end;gap:3px;height:110px;padding-bottom:1.5rem;border-bottom:1px solid var(--borda);">
      ${faixasPares.map(([k, v]) => `
        <div style="flex:1;height:${Math.max(2, Math.round(v / maxF * 90))}px;
                    background:linear-gradient(0deg,var(--roxo),var(--roxo-claro));
                    border-radius:3px 3px 0 0;transition:height 0.8s;"
             title="${k}–${+k + 4}: ${v} rolagem(ns)"></div>`).join('')}
    </div>
    <div style="display:flex;gap:3px;margin-top:4px;">
      ${faixasPares.map(([k]) => `
        <span style="flex:1;text-align:center;font-family:'Share Tech Mono',monospace;font-size:0.58rem;color:var(--texto-sub);overflow:hidden;">${k}</span>`).join('')}
    </div>`;
}

// ── INICIALIZAÇÃO ─────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', function() {
    exigirLogin();
    inicializarNavbar();
    registrarAcessoPagina('estatistica');

    const usuario = getUsuarioLogado();

    // Reutiliza o mesmo endpoint do histórico — mesmos dados, cálculo diferente
    fetch('http://localhost:8080/rolagem/historico/' + usuario.id, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
    })
        .then(function(response) {
            if (response.ok) return response.json();
            console.error('Erro ao buscar rolagens: ' + response.status);
            return [];
        })
        .then(function(lista) {
            renderizarEstatisticas(lista || []);
        })
        .catch(function(error) {
            console.error(error);
            renderizarEstatisticas([]);
        });
});