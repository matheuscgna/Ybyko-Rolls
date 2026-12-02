/* ============================================================
   CADASTRO.JS
   Responsabilidade: registrar novo usuário.
   Depende de: auth.js, navbar.js, auditoria.js
============================================================ */

import { redirecionarSeLogado }          from './auth.js';
import { inicializarNavbar, mostrarAlerta } from './navbar.js';
import { registrarLog }                  from './auditoria.js';
import { registrarAcessoPagina } from './auditoria.js';

// ── FUNÇÕES ──────────────────────────────────────────────────

// Privada — só o addEventListener abaixo a chama
function fazerCadastro() {
    const nome   = document.getElementById('cad-nome').value.trim();
    const email  = document.getElementById('cad-email').value.trim();
    const senha  = document.getElementById('cad-senha').value;
    const termos = document.getElementById('aceitar-termos').checked;
    const alerta = document.getElementById('alerta-cadastro');

    // Validações de front-end — aliviam o servidor de requisições inválidas
    if (!nome || !email || !senha) {
        mostrarAlerta(alerta, '⚠ Preencha todos os campos.', 'erro'); return;
    }
    if (senha.length < 6) {
        mostrarAlerta(alerta, '⚠ Senha com mínimo 6 caracteres.', 'erro'); return;
    }
    if (!termos) {
        mostrarAlerta(alerta, '⚠ Aceite os Termos de Uso.', 'erro'); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        mostrarAlerta(alerta, '⚠ E-mail inválido.', 'erro'); return;
    }

    // "termos" não vai ao servidor — é validação de UI, não de negócio
    const cadastroDTO = { nome, email, senha };

    fetch('http://localhost:8080/usuario/cadastro', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept':       'application/json'
        },
        body: JSON.stringify(cadastroDTO)
    })
        .then(function(response) {
            if (response.status === 201) return response.json();
            if (response.status === 409) {
                mostrarAlerta(alerta, '✕ E-mail já cadastrado.', 'erro');
            } else if (response.status === 400) {
                mostrarAlerta(alerta, '✕ Dados inválidos. Verifique os campos.', 'erro');
            } else {
                mostrarAlerta(alerta, '✕ Erro no servidor. Tente novamente.', 'erro');
            }
            return null;
        })
        .then(function(usuario) {
            if (!usuario) return;
            registrarLog('Cadastro: ' + usuario.email);
            mostrarAlerta(alerta, '✓ Conta criada! Redirecionando...', 'sucesso');
            setTimeout(() => window.location.href = '/login', 1500);
        })
        .catch(function(error) {
            console.error(error);
            mostrarAlerta(alerta, '✕ Sem conexão com o servidor.', 'erro');
        });
}

// ── INICIALIZAÇÃO ─────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', function() {
    redirecionarSeLogado();
    inicializarNavbar();
    registrarAcessoPagina('cadastro');

    document.getElementById('btn-cadastro')
        .addEventListener('click', fazerCadastro);
});