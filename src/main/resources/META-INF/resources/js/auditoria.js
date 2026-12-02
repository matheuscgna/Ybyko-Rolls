/* ============================================================
   AUDITORIA.JS
   Responsabilidade: registrar e exibir logs de auditoria.
   Depende de: auth.js, util.js
============================================================ */


import { getUsuarioLogado } from './auth.js';
import { escaparHtml }      from './util.js';


// Variável de módulo — guarda os logs buscados do servidor.
// Substitui o array 'logs' que vinha do localStorage.
// Só existe enquanto a página estiver aberta — sem persistência local.
let logsCached = [];

// ── REGISTRO ─────────────────────────────────────────────────

export function registrarLog(acao) {
    const u = getUsuarioLogado();

    const logDTO = {
        usuario:   u ? u.nome : 'Anônimo',
        usuarioId: u ? u.id   : null,
        acao:      acao,
        dataHora:  new Date().toISOString()
    };

    // POST silencioso — não bloqueia o fluxo do usuário
    fetch('http://localhost:8080/auditoria/registrar', {
        method: 'POST',
        keepalive: true, // permite que a requisição termine mesmo se a página fechar
        headers: {
            'Content-Type': 'application/json',
            'Accept':       'application/json'
        },
        body: JSON.stringify(logDTO)
    })
        .catch(function(error) {
            console.error('Falha ao registrar log:', error);
        });
}

// auditoria.js — NOVA função, adicione abaixo do registrarLog

// Registra que uma página foi aberta ou atualizada.
// Exportada para que cada página chame com uma única linha.
export function registrarAcessoPagina(nomePagina) {
    // Pergunta ao navegador COMO esta página foi carregada.
    // O "?." evita erro caso o navegador não suporte a API.
    const tipo = performance.getEntriesByType('navigation')[0]?.type;

    const verbo = tipo === 'reload' ? 'Atualização' : 'Acesso';
    registrarLog(`${verbo}: página ${nomePagina}`);
}

// ── RENDERIZAÇÃO ─────────────────────────────────────────────

// Privada — só usada dentro deste módulo
function renderizarTabelaLogs(lista) {
    const tbody = document.getElementById('auditoria-tbody');
    if (!tbody) return;


    if (lista.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" style="text-align:center;padding:2rem;color:var(--texto-sub);">Nenhum registro encontrado</td></tr>`;
        return;
    }

    // slice().reverse() cria cópia antes de inverter — não muta o original
    tbody.innerHTML = lista.slice().reverse().map(l => {
        const data = new Date(l.dataHora);

        // Corrigido: parêntese de toLocaleTimeString fechado corretamente
        const dataFormatada = data.toLocaleDateString('pt-BR') + ' ' +
            data.toLocaleTimeString('pt-BR', {
                hour:   '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });

        const acaoLower = (l.acao || '').toLowerCase();
        let corAcao = 'var(--texto)';
        if (acaoLower.startsWith('login'))    corAcao = 'var(--verde)';
        if (acaoLower.startsWith('logout'))   corAcao = 'rgba(255,150,50,0.9)';
        if (acaoLower.startsWith('rolagem'))  corAcao = 'var(--roxo-claro)';
        if (acaoLower.startsWith('cadastro')) corAcao = 'rgba(100,200,255,0.9)';
        if (acaoLower.startsWith('acesso'))      corAcao = 'var(--texto-sub)';
        if (acaoLower.startsWith('atualização')) corAcao = 'rgba(255,200,50,0.9)';
        if (acaoLower.startsWith('perfil'))      corAcao = 'rgba(255,100,100,0.9)';

        return `<tr>
      <td style="color:var(--texto-sub);font-family:'Share Tech Mono',monospace;font-size:0.78rem;white-space:nowrap;">${dataFormatada}</td>
<td style="font-weight:600;">${escaparHtml(l.usuario || 'Anônimo')}</td>
<td style="color:${corAcao};font-family:'Share Tech Mono',monospace;font-size:0.85rem;">${escaparHtml(l.acao || '-')}</td>
    </tr>`;
    }).join('');
}

// Privada — usa logsCached em vez de logs do localStorage
function filtrarLogs(termo) {
    if (!termo) {
        renderizarTabelaLogs(logsCached);
        return;
    }
    const filtrados = logsCached.filter(l =>
        (l.usuario || '').toLowerCase().includes(termo) ||
        (l.acao    || '').toLowerCase().includes(termo)
    );
    renderizarTabelaLogs(filtrados);
}

// ── INICIALIZAÇÃO ─────────────────────────────────────────────

export function inicializarAuditoria() {
    fetch('http://localhost:8080/auditoria/lista', {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
    })
        .then(function(response) {
            if (response.ok) return response.json();
            console.error('Erro ao buscar logs: ' + response.status);
        })
        .then(function(lista) {
            if (!lista) return;

            // Salva no cache do módulo — filtrarLogs vai usar este array
            logsCached = lista;

            const totalEl = document.getElementById('auditoria-total');
            if (totalEl) totalEl.textContent = lista.length + ' registro(s) no total';

            renderizarTabelaLogs(lista);
        })
        .catch(function(error) {
            console.error(error);
        });

    // Campo de busca filtra sobre logsCached
    document.getElementById('auditoria-busca')
        ?.addEventListener('input', function() {
            filtrarLogs(this.value.trim().toLowerCase());
        });
}