package br.edu.ifg.luziana.pw.controller;

import br.edu.ifg.luziana.pw.model.bo.LogBO;
import br.edu.ifg.luziana.pw.model.dto.LogDTO;
import io.quarkus.qute.CheckedTemplate;
import io.quarkus.qute.TemplateInstance;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Path("auditoria")
public class AuditoriaController {

    @Inject
    LogBO logBO;

    @CheckedTemplate
    public static class Templates {
        public static native TemplateInstance auditoria();
    }

    @GET
    @Produces(MediaType.TEXT_HTML)
    public TemplateInstance auditoria() {
        return Templates.auditoria();
    }

    @GET
    @Path("lista")
    @Produces(MediaType.APPLICATION_JSON)
    public Response lista() {
        return logBO.listar();
    }

    @POST
    @Path("registrar")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response registrar(LogDTO dto) {
        return logBO.registrar(dto);
    }
}