package br.edu.ifg.luziana.pw.model.bo;

import br.edu.ifg.luziana.pw.model.dao.LogDAO;
import br.edu.ifg.luziana.pw.model.dto.LogDTO;
import br.edu.ifg.luziana.pw.model.entity.Log;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.core.Response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RequestScoped
public class LogBO {

    @Inject
    LogDAO logDAO;

    public Response registrar(LogDTO dto) {

        if (dto.getAcao() == null || dto.getAcao().isBlank()) {
            return Response.status(Response.Status.BAD_REQUEST).build();
        }

        // O servidor define a dataHora — mais confiável que a hora do cliente
        Log log = new Log();
        log.setUsuario(dto.getUsuario());
        log.setUsuarioId(dto.getUsuarioId());
        log.setAcao(dto.getAcao());
        log.setDataHora(LocalDateTime.now());

        logDAO.insert(log);

        // Devolve o log com a dataHora real do servidor
        LogDTO resposta = entidadeParaDTO(log);
        return Response.status(Response.Status.CREATED).entity(resposta).build();
    }

    public Response listar() {
        List<Log> logs = logDAO.listarTodos();

        List<LogDTO> dtos = logs.stream()
                .map(this::entidadeParaDTO)
                .collect(Collectors.toList());

        return Response.ok(dtos).build();
    }

    private LogDTO entidadeParaDTO(Log l) {
        return new LogDTO(
                l.getId(),
                l.getUsuario(),
                l.getUsuarioId(),
                l.getAcao(),
                l.getDataHora().toString()
        );
    }
}