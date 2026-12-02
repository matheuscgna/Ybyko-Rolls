package br.edu.ifg.luziana.pw.controller;

import br.edu.ifg.luziana.pw.model.bo.RolagemBO;
import br.edu.ifg.luziana.pw.model.dto.RolagemDTO;
import io.quarkus.qute.CheckedTemplate;
import io.quarkus.qute.TemplateInstance;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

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
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response executar(RolagemDTO dto) {
        return rolagemBO.executar(dto);
    }

    // Corrigido: Integer → Long
    @GET
    @Path("historico/{usuarioId}")
    @Produces(MediaType.APPLICATION_JSON)
    public Response historico(@PathParam("usuarioId") Integer usuarioId) {
        return rolagemBO.listarPorUsuario(usuarioId);
    }
}