/* ============================================================
   ROLAGEM.JS
   Responsabilidade: seleção de dado, execução e exibição.
   Depende de: auth.js, navbar.js, auditoria.js
============================================================ */

import { exigirLogin, getUsuarioLogado } from './auth.js';
import { inicializarNavbar }             from './navbar.js';
import { registrarLog }                  from './auditoria.js';
import { registrarAcessoPagina } from './auditoria.js';

let facesSelecionadas = 6;
let rolagensRecentes  = [];

// ── SELEÇÃO DE DADO ───────────────────────────────────────────

function selecionarDado(faces) {
    facesSelecionadas = faces;
    document.querySelectorAll('.dado-btn')
        .forEach(b => b.classList.remove('selecionado'));
    document.getElementById('dado-' + faces).classList.add('selecionado');
    document.getElementById('faces-display').value = 'd' + faces;
    atualizarNotacao();
}

function atualizarNotacao() {
    const qtd   = parseInt(document.getElementById('qtd-dados').value)  || 1;
    const bonus = parseInt(document.getElementById('bonus-valor').value) || 0;
    let notacao = qtd + 'd' + facesSelecionadas;
    if (bonus > 0) notacao += '+' + bonus;
    if (bonus < 0) notacao += bonus;
    document.getElementById('notacao-atual').textContent = notacao;
}

// ── EXECUÇÃO ──────────────────────────────────────────────────

function executarRolagem() {
    const qtd   = Math.min(20, Math.max(1, parseInt(document.getElementById('qtd-dados').value) || 1));
    const faces = facesSelecionadas;
    const bonus = parseInt(document.getElementById('bonus-valor').value) || 0;

    const btn = document.getElementById('btn-rolar');
    btn.classList.add('rolando');
    btn.disabled = true;
    animarDadosVoando(qtd);

    const usuario = getUsuarioLogado();

    const rolagemDTO = {
        usuarioId: usuario.id,
        qtd,
        faces,
        bonus
    };

    fetch('http://localhost:8080/rolagem/executar', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept':       'application/json'
        },
        body: JSON.stringify(rolagemDTO)
    })
        .then(function(response) {
            btn.classList.remove('rolando');
            btn.disabled = false;
            if (response.ok) return response.json();
            console.error('Erro ao executar rolagem: ' + response.status);
            return null;
        })
        .then(function(rolagem) {
            if (!rolagem) return;
            rolagensRecentes.unshift(rolagem);
            registrarLog('Rolagem: ' + rolagem.notacao + ' = ' + rolagem.total);
            mostrarResultado(rolagem);
            renderizarRecentes();
        })
        .catch(function(error) {
            btn.classList.remove('rolando');
            btn.disabled = false;
            console.error(error);
        });
}

// ── EXIBIÇÃO ──────────────────────────────────────────────────

function mostrarResultado(r) {
    const area = document.getElementById('area-resultado');
    let detalhe = '';
    if (r.qtd > 1 || r.bonus !== 0) {
        detalhe = '[' + r.resultados.join(', ') + ']';
        if (r.bonus !== 0) detalhe += (r.bonus > 0 ? ' + ' : ' ') + r.bonus;
        detalhe += ' = ' + r.total;
    }
    area.innerHTML = `
    <div class="resultado-notacao">${r.notacao}</div>
    <div class="dados-valores">
      ${r.resultados.map((val, i) =>
        `<div class="dado-resultado" style="animation-delay:${i * 70}ms">${val}</div>`
    ).join('')}
    </div>
    <div class="resultado-total">${r.total}</div>
    ${detalhe ? `<div class="resultado-detalhe">${detalhe}</div>` : ''}`;
}

function renderizarRecentes() {
    const usuario = getUsuarioLogado();
    const recentes = rolagensRecentes
        .filter(r => r.usuarioId === usuario.id)
        .slice(0, 8);

    const lista = document.getElementById('lista-recentes');
    if (recentes.length === 0) {
        lista.innerHTML = `<div class="vazio"><span class="vazio-icon">🎲</span><p>Nenhuma rolagem ainda</p></div>`;
        return;
    }
    lista.innerHTML = recentes.map(r => {
        const hora = new Date(r.dataHora)
            .toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        return `<div class="rolagem-recente">
      <span class="badge-notacao">${r.notacao}</span>
      <span class="rolagem-hora">${hora}</span>
      <span class="rolagem-total-badge">${r.total}</span>
    </div>`;
    }).join('');
}

// ── ANIMAÇÃO ──────────────────────────────────────────────────

function animarDadosVoando(qtd) {
    const overlay = document.getElementById('overlay-dados');
    if (!overlay) return;
    overlay.classList.add('ativo');
    overlay.innerHTML = '';
    const simbolos = ['⚀','⚁','⚂','⚃','⚄','⚅','🎲'];
    for (let i = 0; i <

    Math.min(qtd + 2, 7); i++) {
        const el = document.createElement('div');
        el.className   = 'dado-voando';
        el.textContent = simbolos[Math.floor(Math.random() * simbolos.length)];
        el.style.left  = (15 + Math.random() * 70) + '%';
        el.style.top   = (15 + Math.random() * 70) + '%';
        el.style.animationDelay = (i * 80) + 'ms';
        overlay.appendChild(el);
    }
    setTimeout(() => {
        overlay.classList.remove('ativo');
        overlay.innerHTML = '';
    }, 900);
}

// ── INICIALIZAÇÃO ─────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', function() {
    exigirLogin();
    inicializarNavbar();
    atualizarNotacao();
    renderizarRecentes();
    registrarAcessoPagina('rolagem');

    document.querySelectorAll('.dado-btn').forEach(function(btn) {
        const faces = parseInt(btn.id.replace('dado-', ''));
        btn.addEventListener('click', function() {
            selecionarDado(faces);
        });
    });

    document.getElementById('qtd-dados')
        .addEventListener('input', atualizarNotacao);
    document.getElementById('bonus-valor')
        .addEventListener('input', atualizarNotacao);
    document.getElementById('btn-rolar')
        .addEventListener('click', executarRolagem);
});