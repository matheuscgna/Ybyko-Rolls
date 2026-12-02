package br.edu.ifg.luziana.pw.filter;

import jakarta.ws.rs.container.ContainerResponseContext;
import jakarta.ws.rs.core.NewCookie;
import org.jboss.resteasy.reactive.server.ServerResponseFilter;

import static java.util.Objects.isNull;

public class ResponseFilter {

    // Nome do cookie. Deve ser igual ao mp.jwt.token.cookie do application.properties
    private static final String COOKIE_JWT = "jwt-token";

    // Cabeçalho temporário: o UsuarioBO entrega o token ao filtro por aqui.
    // Deve ser igual ao nome usado em .header("jwt-token", token) no BO.
    private static final String HEADER_TOKEN = "jwt-token";

    // @ServerResponseFilter marca este metodo para rodar em toda resposta.
    @ServerResponseFilter
    public void responseFilter(ContainerResponseContext responseContext) {

        String token = responseContext.getHeaderString(HEADER_TOKEN);

        // Remove o cabeçalho temporário SEMPRE, antes de qualquer return.
        // Se ele ficasse na resposta, o JavaScript poderia ler o token.
        responseContext.getHeaders().remove(HEADER_TOKEN);

        // A maioria das respostas não tem token (rolagem, histórico...).
        // Para elas o filtro não faz nada.
        if (isNull(token)) {
            return;
        }

        NewCookie cookie = new NewCookie.Builder(COOKIE_JWT)
                .value(token)
                .path("/")                              // vale para o site inteiro
                .maxAge(3600)                           // 1 hora, igual à validade do token
                .secure(false)                          // false só em http://localhost
                .httpOnly(true)                         // o JavaScript não lê o cookie
                .sameSite(NewCookie.SameSite.LAX)       // não vai em requisições de outros sites
                .build();

        responseContext.getHeaders().add("Set-Cookie", cookie);
    }
}