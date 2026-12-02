package br.edu.ifg.luziana.pw.controller;

import br.edu.ifg.luziana.pw.model.bo.UsuarioBO;
import br.edu.ifg.luziana.pw.model.dto.CadastroDTO;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import br.edu.ifg.luziana.pw.model.dto.AlterarPerfilDTO;
import jakarta.annotation.security.RolesAllowed;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.SecurityContext;
import br.edu.ifg.luziana.pw.util.Seguranca;

@Path("/usuario")
public class UsuarioController {

    @Inject
    UsuarioBO usuarioBO;

    @POST
    @Path("cadastro")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response cadastrar(CadastroDTO dto) {
        return usuarioBO.cadastrar(dto);
    }



    // PUT /usuario/{id}/perfil
// PUT, e não POST, porque estamos ALTERANDO um recurso que já existe.
// {id} é um parâmetro de caminho: @PathParam o extrai da URL.
    @GET
    @Path("lista")
    @RolesAllowed("admin")                      // novo
    @Produces(MediaType.APPLICATION_JSON)
    public Response lista() { return usuarioBO.listar(); }

    @PUT
    @Path("{id}/perfil")
    @RolesAllowed("admin")                      // novo
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response alterarPerfil(@PathParam("id") Integer id,
                                  AlterarPerfilDTO dto,
                                  @Context SecurityContext ctx) {
        return usuarioBO.alterarPerfil(Seguranca.emailDe(ctx), id, dto);
    }
}