package br.edu.ifg.luziana.pw.controller;

import br.edu.ifg.luziana.pw.model.bo.UsuarioBO;
import br.edu.ifg.luziana.pw.model.dto.UsuarioDTO;
import br.edu.ifg.luziana.pw.model.dto.AutenticacaoDTO;
import io.quarkus.qute.CheckedTemplate;
import io.quarkus.qute.TemplateInstance;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.annotation.security.RolesAllowed;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.NewCookie;
import jakarta.ws.rs.core.SecurityContext;
import br.edu.ifg.luziana.pw.util.Seguranca;

@Path("login")
public class LoginController{

    private final UsuarioBO usuarioBO;

    @Inject
    public LoginController(UsuarioBO usuarioBO) {
        this.usuarioBO = usuarioBO;
    }

    @CheckedTemplate
    public static class Templates {
        public static native TemplateInstance login();
    }


    @GET
    @Produces(MediaType.TEXT_HTML)
    public TemplateInstance login() {
        return Templates.login();
    }

    @POST
    @Path("autenticar")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response autenticar(AutenticacaoDTO dto) {
        // Controller não tem mais nenhuma regra — só delega ao BO
        return usuarioBO.autenticar(dto);
    }

    // GET /login/sessao: o front pergunta "quem sou eu?"
    @GET
    @Path("sessao")
    @RolesAllowed({"admin", "player"})
    @Produces(MediaType.APPLICATION_JSON)
    public Response sessao(@Context SecurityContext ctx) {
        return usuarioBO.sessao(Seguranca.emailDe(ctx));
    }

    // POST /login/sair: o servidor manda o navegador APAGAR o cookie.
    // Como é HttpOnly, só o servidor consegue apagá-lo.
    // Nome e path precisam ser idênticos aos do cookie criado no ResponseFilter.
    @POST
    @Path("sair")
    public Response sair() {
        NewCookie expirado = new NewCookie.Builder("jwt-token")
                .value("")
                .path("/")
                .maxAge(0)          // 0 = expira agora
                .httpOnly(true)
                .build();
        return Response.noContent().cookie(expirado).build();
    }
}
