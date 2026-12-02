/* ============================================================
   AUTH.JS — Gerenciamento de sessão
   Exportado para: todos os módulos que precisam saber
   quem está logado ou verificar permissões.
============================================================ */

export function getUsuarioLogado() {
    const d = sessionStorage.getItem('ybyko_sessao');
    return d ? JSON.parse(d) : null;
}

export function setUsuarioLogado(usuario) {
    sessionStorage.setItem('ybyko_sessao', JSON.stringify(usuario));
}

export function limparSessao() {
    sessionStorage.removeItem('ybyko_sessao');
}

// Redireciona para login se não houver sessão ativa
export function exigirLogin() {
    if (!getUsuarioLogado()) window.location.href = '/login';
}

// Se NÃO for admin, redireciona para Rolagem.
// Se não estiver logado, redireciona para Login.
export function exigirAdmin() {
    const u = getUsuarioLogado();
    if (!u) { window.location.href = '/login'; return; }
    if (u.perfil !== 'admin') { window.location.href = '/rolagem'; }
}

// Se já estiver logado, vai para Rolagem (evita ver login/cadastro)
export function redirecionarSeLogado() {
    if (getUsuarioLogado()) window.location.href = '/rolagem';
}