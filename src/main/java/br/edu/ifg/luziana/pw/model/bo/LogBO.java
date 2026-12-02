package br.edu.ifg.luziana.pw.model.bo;

import br.edu.ifg.luziana.pw.model.dao.LogDAO;
import br.edu.ifg.luziana.pw.model.dao.UsuarioDAO;
import br.edu.ifg.luziana.pw.model.dto.LogDTO;
import br.edu.ifg.luziana.pw.model.entity.Log;
import br.edu.ifg.luziana.pw.model.entity.Usuario;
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
    @Inject
    UsuarioDAO usuarioDAO;

    // Quem fez a ação vem do TOKEN. O usuario/usuarioId enviados no JSON são ignorados.
// Sem token, a ação é registrada como "Anônimo".
    public Response registrar(String emailLogado, LogDTO dto) {

        if (dto.getAcao() == null || dto.getAcao().isBlank()) {
            return Response.status(Response.Status.BAD_REQUEST).build();
        }

        Usuario autor = usuarioDAO.buscarPorEmail(emailLogado);

        Log log = new Log();
        log.setUsuario(autor != null ? autor.getNome() : "Anônimo");
        log.setUsuarioId(autor != null ? autor.getId() : null);
        log.setAcao(dto.getAcao());
        log.setDataHora(LocalDateTime.now());

        logDAO.insert(log);
        return Response.status(Response.Status.CREATED).entity(entidadeParaDTO(log)).build();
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