package br.edu.ifg.luziana.pw.controller;


import io.quarkus.qute.CheckedTemplate;
import io.quarkus.qute.TemplateInstance;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;


@Path("historico")
public class HistoricoController{

    @CheckedTemplate
    public static class Templates {
        public static native TemplateInstance historico();
    }


    @GET
    @Produces(MediaType.TEXT_HTML)
    public TemplateInstance historico() {
        return Templates.historico();
    }

}