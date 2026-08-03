package br.edu.ifg.luziana.pw.controller;

import br.edu.ifg.luziana.pw.model.dto.UsuarioDTO;
import br.edu.ifg.luziana.pw.model.dto.AutenticacaoDTO;
import io.quarkus.qute.CheckedTemplate;
import io.quarkus.qute.TemplateInstance;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Path("login")
public class LoginController{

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
    @Consumes(MediaType.APPLICATION_JSON)  // recebe JSON
    @Produces(MediaType.APPLICATION_JSON)  // devolve JSON — linha que provavelmente faltava
    public Response autenticar(AutenticacaoDTO dto) {

        // Conta demo (player)
        if ("demo@rpg.com".equals(dto.getEmail()) && "123456".equals(dto.getSenha())) {
            UsuarioDTO usuario = new UsuarioDTO(1, "Aventureiro", "demo@rpg.com", "player");
            // .entity(usuario) coloca o UsuarioDTO no corpo da resposta
            // Sem isso, o servidor devolve 200 mas vazio — causa do erro
            return Response.ok(usuario).build();
        }

        // Conta admin
        if ("admin@rpg.com".equals(dto.getEmail()) && "admin123".equals(dto.getSenha())) {
            UsuarioDTO usuario = new UsuarioDTO(2, "Administrador", "admin@rpg.com", "admin");
            return Response.ok(usuario).build();
        }

        // Credenciais erradas → 401 sem corpo (não há dados para devolver)
        return Response.status(Response.Status.UNAUTHORIZED).build();
    }
}
