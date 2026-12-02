/* ============================================================
   HISTORICO.JS
   Responsabilidade: exibir e filtrar rolagens do usuário.
   Depende de: auth.js, navbar.js
============================================================ */

import { exigirLogin, getUsuarioLogado } from './auth.js';
import { inicializarNavbar } from './navbar.js';
import { registrarLog }  from './auditoria.js';
import { registrarAcessoPagina } from './auditoria.js';

const ITENS_POR_PAGINA = 8;
let paginaAtual    = 1;
let rolesFiltradas = [];
let todasRolagens  = []; // cache do servidor — substitui o array 'rolagens' do localStorage

// ── BUSCA DO SERVIDOR ─────────────────────────────────────────

function carregarHistorico() {
    const usuario = getUsuarioLogado();

    // Futuramente: GET /rolagem/historico?usuarioId=X
    // Por ora o endpoint ainda não existe — exibe vazio
    fetch('http://localhost:8080/rolagem/historico/' + usuario.id, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
    })
        .then(function(response) {
            if (response.ok) return response.json();
            console.error('Erro ao buscar histórico: ' + response.status);
            return [];
        })
        .then(function(lista) {
            todasRolagens  = lista || [];
            rolesFiltradas = todasRolagens;
            paginaAtual    = 1;
            renderizarHistorico();
        })
        .catch(function(error) {
            console.error(error);
            todasRolagens  = [];
            rolesFiltradas = [];
            renderizarHistorico();
        });
}

// ── FILTROS ───────────────────────────────────────────────────

function aplicarFiltros() {
    const dataInicio = document.getElementById('filtro-inicio').value;
    const dataFim    = document.getElementById('filtro-fim').value;
    const faces      = document.getElementById('filtro-dado').value;

    // Filtra sobre o cache local — sem nova chamada ao servidor
    let filtradas = todasRolagens;
    if (dataInicio) filtradas = filtradas.filter(r => r.dataHora >= dataInicio);
    if (dataFim)    filtradas = filtradas.filter(r => r.dataHora <= dataFim + 'T23:59:59');
    if (faces)      filtradas = filtradas.filter(r => r.faces === parseInt(faces));

    rolesFiltradas = filtradas;
    paginaAtual    = 1;
    renderizarHistorico();
}

function limparFiltros() {
    document.getElementById('filtro-inicio').value = '';
    document.getElementById('filtro-fim').value    = '';
    document.getElementById('filtro-dado').value   = '';
    rolesFiltradas = todasRolagens;
    paginaAtual    = 1;
    renderizarHistorico();
}

// ── RENDERIZAÇÃO ──────────────────────────────────────────────

function renderizarHistorico() {
    const lista = document.getElementById('lista-historico');
    const total = rolesFiltradas.length;

    if (total === 0) {
        lista.innerHTML = `<div class="vazio"><span class="vazio-icon">📜</span><p>Nenhuma rolagem encontrada</p></div>`;
        document.getElementById('paginacao').innerHTML = '';
        return;
    }

    const inicio      = (paginaAtual - 1) * ITENS_POR_PAGINA;
    const paginaDados = rolesFiltradas.slice(inicio, inicio + ITENS_POR_PAGINA);
    const emojiDado   = { 2:'🪙', 4:'△', 6:'🎲', 8:'◇', 10:'⬠', 12:'⬡', 20:'⬟', 100:'💯' };

    lista.innerHTML = paginaDados.map(r => {
        const data    = new Date(r.dataHora);
        const dataStr = data.toLocaleDateString('pt-BR') + ' ' +
            data.toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' });
        const bonusTxt = r.bonus > 0 ? ' +'+r.bonus+' bônus'
            : r.bonus < 0 ? ' '+r.bonus+' bônus' : '';
        return `<div class="historico-card">
      <div class="historico-dado-emoji">${emojiDado[r.faces] || '🎲'}</div>
      <div class="historico-info">
        <div class="historico-notacao">${r.notacao}</div>
        <div class="historico-detalhes">[${r.resultados.join(', ')}]${bonusTxt} · ${dataStr}</div>
      </div>
      <div class="historico-total">${r.total}</div>
    </div>`;
    }).join('');

    renderizarPaginacao(Math.ceil(total / ITENS_POR_PAGINA));
}

function renderizarPaginacao(totalPaginas) {
    const pag = document.getElementById('paginacao');
    if (totalPaginas <= 1) { pag.innerHTML = ''; return; }

    // Limpa e recria os botões via DOM — sem onclick inline
    pag.innerHTML = '';

    if (paginaAtual > 1) {
        const btn = document.createElement('button');
        btn.className   = 'btn-pagina';
        btn.textContent = '‹';
        btn.addEventListener('click', () => irPagina(paginaAtual - 1));
        pag.appendChild(btn);
    }

    for (let i = Math.max(1, paginaAtual - 2); i <= Math.min(totalPaginas, paginaAtual + 2); i++) {
        const btn = document.createElement('button');
        btn.className   = 'btn-pagina' + (i === paginaAtual ? ' ativa' : '');
        btn.textContent = i;
        const pagina    = i; // captura o valor de i para o closure
        btn.addEventListener('click', () => irPagina(pagina));
        pag.appendChild(btn);
    }

    if (paginaAtual < totalPaginas) {
        const btn = document.createElement('button');
        btn.className   = 'btn-pagina';
        btn.textContent = '›';
        btn.addEventListener('click', () => irPagina(paginaAtual + 1));
        pag.appendChild(btn);
    }
}

function irPagina(p) {
    paginaAtual = p;
    renderizarHistorico();
}

// ── INICIALIZAÇÃO ─────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', function() {
    exigirLogin();
    inicializarNavbar();
    carregarHistorico();
    registrarAcessoPagina('histórico');

    document.getElementById('btn-filtrar')
        .addEventListener('click', aplicarFiltros);
    document.getElementById('btn-limpar')
        .addEventListener('click', limparFiltros);
});