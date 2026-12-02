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
}
