/* ============================================================
   GERENCIAMENTO.JS
   Responsabilidade: admin promove/rebaixa cargos de usuários.
   Depende de: auth.js, navbar.js, auditoria.js
============================================================ */

import { exigirAdmin, getUsuarioLogado, setUsuarioLogado } from './auth.js';
import { inicializarNavbar, mostrarAlerta }                from './navbar.js';
import { registrarAcessoPagina }                           from './auditoria.js';

// ── LISTAGEM ──────────────────────────────────────────────────

function carregarUsuarios() {
    fetch('http://localhost:8080/usuario/lista', {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
    })
        .then(function(response) {
            return response.ok ? response.json() : null;
        })
        .then(function(lista) {
            if (lista) renderizarTabela(lista);
        })
        .catch(function(error) {
            console.error(error);
        });
}

// Monta as linhas com createElement + textContent, e NÃO com innerHTML.
// Motivo (segurança): o "nome" vem de quem se cadastrou. Se alguém se
// cadastrar com o nome <img src=x onerror=...>, o innerHTML executaria
// esse código no navegador do admin (ataque XSS). textContent trata tudo
// como texto puro, então é seguro por construção.
function renderizarTabela(usuarios) {
    const tbody = document.getElementById('gerenciamento-tbody');
    tbody.innerHTML = '';

    usuarios.forEach(function(u) {
        const tr = document.createElement('tr');

        const tdNome  = document.createElement('td');
        tdNome.textContent = u.nome;
        tdNome.style.fontWeight = '600';

        const tdEmail = document.createElement('td');
        tdEmail.textContent = u.email;

        const tdCargo = document.createElement('td');
        tdCargo.textContent = u.perfil;

        // O botão oferece sempre o cargo OPOSTO ao atual
        const novoPerfil = u.perfil === 'admin' ? 'player' : 'admin';
        const btn = document.createElement('button');
        btn.className   = 'btn-acao';
        btn.textContent = u.perfil === 'admin' ? 'Tornar player' : 'Tornar admin';
        btn.addEventListener('click', function() {
            alterarPerfil(u, novoPerfil, btn);
        });

        const tdAcao = document.createElement('td');
        tdAcao.appendChild(btn);

        tr.append(tdNome, tdEmail, tdCargo, tdAcao);
        tbody.appendChild(tr);
    });
}

// ── AÇÃO ──────────────────────────────────────────────────────

function alterarPerfil(alvo, novoPerfil, btn) {
    const eu     = getUsuarioLogado();
    const alerta = document.getElementById('alerta-gerenciamento');

    // Impede clique duplo enquanto a requisição está em andamento
    btn.disabled = true;

    // AlterarPerfilDTO: o id do alvo vai na URL, o resto no corpo
    const dto = { solicitanteId: eu.id, novoPerfil: novoPerfil };

    fetch('http://localhost:8080/usuario/' + alvo.id + '/perfil', {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Accept':       'application/json'
        },
        body: JSON.stringify(dto)
    })
        .then(function(response) {
            if (response.ok) return response.json();

            // Cada status do BO vira uma mensagem clara para o admin
            const mensagens = {
                401: '✕ Sessão inválida. Faça login novamente.',
                403: '✕ Apenas administradores podem alterar cargos.',
                404: '✕ Usuário não encontrado.',
                400: '✕ Pedido inválido.',
                409: '✕ O sistema precisa de pelo menos outro administrador.'
            };
            mostrarAlerta(alerta, mensagens[response.status] || '✕ Erro no servidor.', 'erro');
            btn.disabled = false;
            return null;
        })
        .then(function(atualizado) {
            if (!atualizado) return;

            // Se o admin mudou o PRÓPRIO cargo, a sessão (sessionStorage) ficou
            // desatualizada. Ela guarda uma cópia do cargo, e o banco é a fonte da verdade.
            // Sem este passo, ele continuaria vendo menus de admin sendo player.
            if (atualizado.id === eu.id) {
                setUsuarioLogado(atualizado);
                if (atualizado.perfil !== 'admin') {
                    window.location.href = '/rolagem';
                    return;
                }
            }

            mostrarAlerta(alerta, '✓ ' + alvo.nome + ' agora é ' + atualizado.perfil + '.', 'sucesso');
            carregarUsuarios(); // recarrega a tabela com os dados reais do banco
        })
        .catch(function(error) {
            console.error(error);
            mostrarAlerta(alerta, '✕ Sem conexão com o servidor.', 'erro');
            btn.disabled = false;
        });
}

// ── INICIALIZAÇÃO ─────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', function() {
    exigirAdmin();
    inicializarNavbar();
    registrarAcessoPagina('gerenciamento'); // função criada na Parte 1
    carregarUsuarios();
});