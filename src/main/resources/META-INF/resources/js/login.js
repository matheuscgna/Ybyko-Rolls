/* ============================================================
   LOGIN.JS
   Responsabilidade: autenticar o usuário.
   Depende de: auth.js, navbar.js, auditoria.js
============================================================ */

import { redirecionarSeLogado, setUsuarioLogado } from './auth.js';
import { inicializarNavbar, mostrarAlerta }        from './navbar.js';
import { registrarLog }                            from './auditoria.js';
import { registrarAcessoPagina } from './auditoria.js';

// ── FUNÇÕES ──────────────────────────────────────────────────

// Sem 'export' — fazerLogin é privada deste módulo.
// Só o addEventListener abaixo a chama.
function fazerLogin() {
    const email  = document.getElementById('login-email').value.trim();
    const senha  = document.getElementById('login-senha').value;
    const alerta = document.getElementById('alerta-login');

    if (!email || !senha) {
        mostrarAlerta(alerta, '⚠ Preencha e-mail e senha.', 'erro');
        return;
    }

    const autenticacaoDTO = { email, senha };

    fetch('http://localhost:8080/login/autenticar', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept':       'application/json'
        },
        body: JSON.stringify(autenticacaoDTO)
    })
        .then(function(response) {
            if (response.ok) {
                const tipo = response.headers.get('Content-Type');
                if (tipo && tipo.includes('application/json')) {
                    return response.json();
                }
                mostrarAlerta(alerta, '✕ Resposta inválida do servidor.', 'erro');
                return null;
            }
            if (response.status === 401) {
                mostrarAlerta(alerta, '✕ E-mail ou senha incorretos.', 'erro');
            } else {
                mostrarAlerta(alerta, '✕ Erro no servidor. Tente novamente.', 'erro');
            }
            return null;
        })
        .then(function(usuario) {
            if (!usuario) return;
            setUsuarioLogado(usuario);
            registrarLog('Login: ' + usuario.email);
            window.location.href = '/rolagem';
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
    registrarAcessoPagina('login');

    document.getElementById('btn-login')
        .addEventListener('click', fazerLogin);

    document.getElementById('login-senha')
        .addEventListener('keypress', function(e) {
            if (e.key === 'Enter') fazerLogin();
        });
});