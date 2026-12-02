package br.edu.ifg.luziana.pw.controller;

import io.quarkus.qute.CheckedTemplate;
import io.quarkus.qute.TemplateInstance;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

@Path("gerenciamento")
public class GerenciamentoController {

    // Template em: templates/GerenciamentoController/gerenciamento.html
    @CheckedTemplate
    public static class Templates {
        public static native TemplateInstance gerenciamento();
    }

    @GET
    @Produces(MediaType.TEXT_HTML)
    public TemplateInstance gerenciamento() {
        return Templates.gerenciamento();
    }
}