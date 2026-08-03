package br.edu.ifg.luziana.pw.controller;


import io.quarkus.qute.CheckedTemplate;
import io.quarkus.qute.TemplateInstance;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;


@Path("/")
public class IndexController{

    @CheckedTemplate
    public static class Templates {
        public static native TemplateInstance index();
    }


    @GET
    @Produces(MediaType.TEXT_HTML)
    public TemplateInstance index() {
        return Templates.index();
    }

}