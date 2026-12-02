package br.edu.ifg.luziana.pw.util;

import jakarta.ws.rs.core.SecurityContext;

import java.security.Principal;

public class Seguranca {

    // Devolve o e-mail (upn do token) de quem fez a requisição,
    // ou null se a chamada for anônima (sem cookie ou token inválido).
    public static String emailDe(SecurityContext ctx) {
        Principal principal = ctx.getUserPrincipal();
        return principal == null ? null : principal.getName();
    }
}