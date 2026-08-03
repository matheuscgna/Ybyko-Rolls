package br.edu.ifg.luziana.pw.controller;


import io.quarkus.qute.CheckedTemplate;
import io.quarkus.qute.TemplateInstance;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;


@Path("cadastro")
public class CadastroController{

    @CheckedTemplate
    public static class Templates {
        public static native TemplateInstance cadastro();
    }


    @GET
    @Produces(MediaType.TEXT_HTML)
    public TemplateInstance cadastro() {
        return Templates.cadastro();
    }

}