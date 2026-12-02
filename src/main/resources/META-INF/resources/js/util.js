/* ============================================================
   UTIL.JS
   Responsabilidade: funções pequenas usadas por vários módulos.
   Não depende de nenhum outro módulo.
============================================================ */

// Converte caracteres especiais do HTML em texto inofensivo.
// "<" vira "&lt;", então o navegador exibe o texto em vez de interpretá-lo como tag.
// Uso correto: texto DENTRO de um elemento (<td>${...}</td>).
// Dentro de atributos (value="${...}") este método não basta, porque as aspas
// não são escapadas. Nesse caso use createElement + setAttribute.
export function escaparHtml(texto) {
    const div = document.createElement('div');
    div.textContent = texto;   // textContent trata tudo como texto puro
    return div.innerHTML;      // devolve a versão já escapada
}