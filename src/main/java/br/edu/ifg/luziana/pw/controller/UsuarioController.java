package br.edu.ifg.luziana.pw.controller;

import br.edu.ifg.luziana.pw.model.dto.CadastroDTO;
import br.edu.ifg.luziana.pw.model.dto.UsuarioDTO;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.ArrayList;
import java.util.List;

// Não tem @CheckedTemplate aqui porque cadastro.html
// já é um arquivo estático — não precisa de template Qute.
// Este controller só expõe endpoints de API (JSON).
@Path("/usuario")
public class UsuarioController {

    // GET /usuario/lista → usado pela página de auditoria do admin
    @GET
    @Path("lista")
    @Produces(MediaType.APPLICATION_JSON)
    public Response lista() {
        // Simulação de banco — igual ao exemplo do professor
        List<UsuarioDTO> usuarios = new ArrayList<>();
        usuarios.add(new UsuarioDTO(1, "Aventureiro",   "demo@rpg.com",  "player"));
        usuarios.add(new UsuarioDTO(2, "Administrador", "admin@rpg.com", "admin"));
        return Response.ok(usuarios).build();
    }

    // POST /usuario/cadastro → chamado pelo fazerCadastro() do script.js
    @POST
    @Path("cadastro")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response cadastrar(CadastroDTO dto) {
        // Validação no servidor: nunca confiar só no front-end
        if (dto.getNome()  == null || dto.getNome().isBlank() ||
                dto.getEmail() == null || dto.getEmail().isBlank() ||
                dto.getSenha() == null || dto.getSenha().length() < 6) {
            return Response.status(Response.Status.BAD_REQUEST).build();
        }

        // Simulação de criação — futuramente virará BO → DAO → banco
        UsuarioDTO novoUsuario = new UsuarioDTO(
                (int)(System.currentTimeMillis() % 100000),
                dto.getNome(),
                dto.getEmail(),
                "player"
        );
        return Response.status(Response.Status.CREATED).entity(novoUsuario).build();
    }
}