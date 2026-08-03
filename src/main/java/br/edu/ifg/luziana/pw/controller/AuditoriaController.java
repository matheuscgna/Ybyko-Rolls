package br.edu.ifg.luziana.pw.controller;


import io.quarkus.qute.CheckedTemplate;
import io.quarkus.qute.TemplateInstance;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import br.edu.ifg.luziana.pw.model.dto.LogDTO;
import java.util.ArrayList;
import java.util.List;


@Path("auditoria")
public class AuditoriaController{

    @CheckedTemplate
    public static class Templates {
        public static native TemplateInstance auditoria();
    }


    @GET
    @Produces(MediaType.TEXT_HTML)
    public TemplateInstance auditoria() {
        return Templates.auditoria();
    }



// Lista em memória — substituto do banco enquanto não temos DAO.
// Em produção, viraria um SELECT * FROM logs ORDER BY dataHora DESC.
// Static para persistir enquanto o servidor estiver rodando.
    private static List<LogDTO> logsServidor = new ArrayList<>();

// GET /auditoria/lista → devolve todos os logs para o admin
// Só o admin deveria acessar — autorização será implementada com filtros futuramente
    @GET
    @Path("lista")
    @Produces(MediaType.APPLICATION_JSON)
    public Response lista() {
    return Response.ok(logsServidor).build();
}

// POST /auditoria/registrar → recebe um log do front e salva no servidor
// Chamado pelo registrarLog() do script.js a cada ação do usuário
    @POST
    @Path("registrar")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response registrar(LogDTO dto) {

    if (dto.getAcao() == null || dto.getAcao().isBlank()) {
        return Response.status(Response.Status.BAD_REQUEST).build();
    }

    // Gera um id temporário — futuramente o banco fará isso automaticamente
    LogDTO novoLog = new LogDTO(
            (int)(System.currentTimeMillis() % 100000),
            dto.getUsuario(),
            dto.getUsuarioId(),
            dto.getAcao(),
            dto.getDataHora()
    );

    logsServidor.add(novoLog);
    return Response.status(Response.Status.CREATED).entity(novoLog).build();
    }
}