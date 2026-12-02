package br.edu.ifg.luziana.pw.controller;

import br.edu.ifg.luziana.pw.model.bo.RolagemBO;
import br.edu.ifg.luziana.pw.model.dto.RolagemDTO;
import br.edu.ifg.luziana.pw.util.Seguranca;
import io.quarkus.qute.CheckedTemplate;
import io.quarkus.qute.TemplateInstance;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;

@Path("/rolagem")
public class RolagemController {

    @Inject
    RolagemBO rolagemBO;

    @CheckedTemplate
    public static class Templates {
        public static native TemplateInstance rolagem();
    }

    @GET
    @Produces(MediaType.TEXT_HTML)
    public TemplateInstance rolagem() {
        return Templates.rolagem();
    }

    // Corrigido: @Path("executar") para bater com o fetch() do JS
    @POST
    @Path("executar")
    @RolesAllowed({"admin", "player"})
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response executar(@Context SecurityContext ctx, RolagemDTO dto) {
        String emailLogado = Seguranca.emailDe(ctx);

        return rolagemBO.executar(emailLogado, dto);
    }

    // Corrigido: Integer → Long
    @GET
    @Path("historico/{usuarioId}")
    @RolesAllowed({"admin", "player"})
    @Produces(MediaType.APPLICATION_JSON)
    public Response historico(@Context SecurityContext ctx, @PathParam("usuarioId") Integer usuarioId) {
        String emailLogado = Seguranca.emailDe(ctx);

        return rolagemBO.listarPorUsuario(emailLogado, usuarioId);
    }
}