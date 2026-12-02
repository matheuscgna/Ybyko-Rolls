/* ============================================================
   NAVBAR.JS
   Responsabilidade: navegação, sidebar, dropdown e alertas.
   Depende de: auth.js, auditoria.js
============================================================ */

import { getUsuarioLogado, limparSessao } from './auth.js';
import { registrarLog }                   from './auditoria.js';
import { registrarAcessoPagina } from './auditoria.js';
import { escaparHtml } from './util.js';

// ── UTILITÁRIO ───────────────────────────────────────────────

// navbar.js — perto do topo, fora de qualquer função
let navbarInicializada = false;




export function mostrarAlerta(elemento, mensagem, tipo) {
    elemento.textContent = mensagem;
    elemento.className   = 'alerta ' + tipo;
}

// ── SIDEBAR ──────────────────────────────────────────────────

function toggleSidebar() {
    const sidebar   = document.getElementById('sidebar');
    const overlay   = document.getElementById('sidebar-overlay');
    const hamburger = document.getElementById('navbar-hamburger');
    const aberta    = sidebar.classList.contains('aberta');

    if (aberta) {
        sidebar.classList.remove('aberta');
        overlay.classList.remove('ativo');
        hamburger.classList.remove('aberto');
    } else {
        sidebar.classList.add('aberta');
        overlay.classList.add('ativo');
        hamburger.classList.add('aberto');
    }
}

function fecharSidebar() {
    document.getElementById('sidebar').classList.remove('aberta');
    document.getElementById('sidebar-overlay').classList.remove('ativo');
    document.getElementById('navbar-hamburger').classList.remove('aberto');
}

// ── DROPDOWN DE PERFIL ────────────────────────────────────────

function togglePerfil() {
    document.getElementById('perfil-dropdown').classList.toggle('aberto');
}

// Fecha o dropdown ao clicar fora — fica no nível do módulo
// pois precisa escutar o documento inteiro
document.addEventListener('click', function(e) {
    const dropdown = document.getElementById('perfil-dropdown');
    const icone    = document.getElementById('perfil-icone');
    if (!dropdown || !icone) return;
    if (!dropdown.contains(e.target) && !icone.contains(e.target)) {
        dropdown.classList.remove('aberto');
    }
});

// ── LOGOUT ───────────────────────────────────────────────────

export function fazerLogout() {
    const u = getUsuarioLogado();
    // Enviado ANTES de apagar o cookie: a requisição sai com o token anexado
    if (u) registrarLog('Logout: ' + u.email);

    fetch('http://localhost:8080/login/sair', { method: 'POST' })
        .finally(function() {          // só navega depois que o cookie foi apagado
            limparSessao();
            window.location.href = '/';
        });
}

// ── NAVBAR PRINCIPAL ──────────────────────────────────────────

export function inicializarNavbar() {
    if (navbarInicializada) return;   // chamadas seguintes não fazem nada
    navbarInicializada = true;

    const usuario     = getUsuarioLogado();
    const paginaAtual = document.body.dataset.pagina;


    // ── Dropdown de perfil ──
    const dropdown = document.getElementById('perfil-dropdown');
    if (!dropdown) return;

    if (usuario) {
        const linkAuditoria = usuario.perfil === 'admin'
            ? `<a href="/auditoria" class="perfil-dropdown-item"><span>🔍</span> Auditoria</a>`
            : '';
        const linkGerenciar = usuario.perfil === 'admin'
            ? `<a href="/gerenciamento" class="perfil-dropdown-item"><span>👥</span> Usuários</a>`
            : '';
        const badgeAdmin = usuario.perfil === 'admin'
            ? `<span class="badge-admin">admin</span>`
            : '';

        dropdown.innerHTML = `
      <div class="perfil-dropdown-header">
        <div class="perfil-dropdown-nome">${escaparHtml(usuario.nome)} ${badgeAdmin}</div>
        <div class="perfil-dropdown-email">${escaparHtml(usuario.email)}</div>
      </div>
      <a href="/rolagem"     class="perfil-dropdown-item"><span>🎲</span> Rolagem</a>
      <a href="/historico"   class="perfil-dropdown-item"><span>📜</span> Histórico</a>
      <a href="/estatistica" class="perfil-dropdown-item"><span>📊</span> Estatísticas</a>
      ${linkAuditoria}
      ${linkGerenciar}
      
      <div class="perfil-dropdown-divider"></div>
      <button class="perfil-dropdown-item sair" id="btn-logout-dropdown">
        <span>🚪</span> Sair
      </button>`;

        // Conecta o logout do dropdown via addEventListener
        // Não podemos fazer isso antes do innerHTML ser gerado
        document.getElementById('btn-logout-dropdown')
            .addEventListener('click', fazerLogout);

    } else {
        dropdown.innerHTML = `
      <div class="perfil-dropdown-header">
        <div class="perfil-dropdown-nome">Olá, aventureiro!</div>
        <div class="perfil-dropdown-email">Faça login para continuar</div>
      </div>
      <a href="/login"    class="perfil-dropdown-item"><span>🔑</span> Entrar</a>
      <a href="/cadastro" class="perfil-dropdown-item"><span>✨</span> Criar conta</a>`;
    }

    // ── Sidebar ──
    const secaoLogado    = document.getElementById('sidebar-logado');
    const secaoDeslogado = document.getElementById('sidebar-deslogado');

    if (secaoLogado && secaoDeslogado) {
        if (usuario) {
            secaoLogado.style.display    = 'block';
            secaoDeslogado.style.display = 'none';

            const el = document.getElementById('sidebar-nome');
            if (el) el.textContent = usuario.nome;

            if (usuario.perfil === 'admin') {
                const linkAuditoria = document.createElement('a');
                linkAuditoria.href = '/auditoria';
                linkAuditoria.className = 'sidebar-item';
                linkAuditoria.setAttribute('data-pagina', 'auditoria');
                linkAuditoria.innerHTML = '<span class="sidebar-item-icone">🔍</span> Auditoria';

                const linkGerenciar = document.createElement('a');
                linkGerenciar.href      = '/gerenciamento';
                linkGerenciar.className = 'sidebar-item';
                linkGerenciar.setAttribute('data-pagina', 'gerenciamento');
                linkGerenciar.innerHTML = '<span class="sidebar-item-icone">👥</span> Usuários';
                const divisor = secaoLogado.querySelector('.sidebar-divider');
                if (divisor) secaoLogado.insertBefore(linkGerenciar, divisor);

                const divider = secaoLogado.querySelector('.sidebar-divider');
                if (divider) secaoLogado.insertBefore(linkAuditoria, divider);
            }
        } else {
            secaoLogado.style.display    = 'none';
            secaoDeslogado.style.display = 'block';
        }
    }
    // Marca o link ativo na navbar e sidebar
    if (paginaAtual) {
        document.querySelectorAll(`[data-pagina="${paginaAtual}"]`)
            .forEach(el => el.classList.add('ativo'));
    }

    // ── Eventos dos elementos fixos da navbar ──
    // Conectados aqui para que cada página não precise fazer isso manualmente
    document.getElementById('navbar-hamburger')
        ?.addEventListener('click', toggleSidebar);

    document.getElementById('sidebar-overlay')
        ?.addEventListener('click', fecharSidebar);

    document.getElementById('perfil-icone')
        ?.addEventListener('click', togglePerfil);

    // Logout da sidebar (btn-logout existe no HTML fixo)
    document.getElementById('btn-logout')
        ?.addEventListener('click', fazerLogout);
}