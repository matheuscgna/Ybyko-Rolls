package br.edu.ifg.luziana.pw.controller;

import br.edu.ifg.luziana.pw.model.bo.UsuarioBO;
import br.edu.ifg.luziana.pw.model.dto.CadastroDTO;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import br.edu.ifg.luziana.pw.model.dto.AlterarPerfilDTO;

@Path("/usuario")
public class UsuarioController {

    @Inject
    UsuarioBO usuarioBO;

    @GET
    @Path("lista")
    @Produces(MediaType.APPLICATION_JSON)
    public Response lista() {
        return usuarioBO.listar();
    }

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
    @PUT
    @Path("{id}/perfil")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response alterarPerfil(@PathParam("id") Integer id, AlterarPerfilDTO dto) {
        return usuarioBO.alterarPerfil(id, dto);
    }
}