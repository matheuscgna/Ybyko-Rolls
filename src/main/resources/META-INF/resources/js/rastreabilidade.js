/* ============================================================
   RASTREABILIDADE.JS
   Responsabilidade: página de auditoria (exclusivo admin).
   Depende de: auth.js, navbar.js, auditoria.js
============================================================ */

import { exigirAdmin }      from './auth.js';
import { inicializarNavbar } from './navbar.js';
import { inicializarAuditoria } from './auditoria.js';
import { registrarAcessoPagina } from './auditoria.js';


// ── INICIALIZAÇÃO ─────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', function() {

    // 1. PRIMEIRO — protege a página antes de qualquer renderização.
    //    Se não for admin, redireciona imediatamente.
    exigirAdmin();

    // 2. Monta navbar com badge admin e link de auditoria
    inicializarNavbar();

    // 3. Carrega logs do servidor e renderiza a tabela.
    //    O contador de total é atualizado dentro de inicializarAuditoria()
    //    após receber a resposta do servidor.
    inicializarAuditoria();

    registrarAcessoPagina('auditoria');
});