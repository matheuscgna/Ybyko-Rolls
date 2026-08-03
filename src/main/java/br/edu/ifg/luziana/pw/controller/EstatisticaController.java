package br.edu.ifg.luziana.pw.controller;


import io.quarkus.qute.CheckedTemplate;
import io.quarkus.qute.TemplateInstance;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;

@Path("estatistica")
public class EstatisticaController{

    @CheckedTemplate
    public static class Templates {
        public static native TemplateInstance estatistica();
    }


    @GET
    @Produces(MediaType.TEXT_HTML)
    public TemplateInstance estatistica() {
        return Templates.estatistica();
    }

}