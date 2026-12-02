package br.edu.ifg.luziana.pw.model.bo;

import br.edu.ifg.luziana.pw.model.dao.RolagemDAO;
import br.edu.ifg.luziana.pw.model.dao.UsuarioDAO;
import br.edu.ifg.luziana.pw.model.dto.RolagemDTO;
import br.edu.ifg.luziana.pw.model.entity.Rolagem;
import br.edu.ifg.luziana.pw.model.entity.Usuario;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.core.Response;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@RequestScoped
public class RolagemBO {

    @Inject
    RolagemDAO rolagemDAO;

    @Inject
    UsuarioDAO usuarioDAO;

    public Response executar(String emailLogado, RolagemDTO dto) {

        if (dto.getQtd() < 1 || dto.getQtd() > 20) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("Quantidade inválida").build();
        }
        if (dto.getFaces() < 2) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("Faces inválidas").build();
        }

        // Busca o Usuario no banco para associar à Rolagem
        // Sem essa associação o JPA não consegue salvar a chave estrangeira
        Usuario usuario = usuarioDAO.buscarPorEmail(emailLogado);
        if (usuario == null) {
            return Response.status(Response.Status.UNAUTHORIZED).build();
        }

        // Sorteio — lógica de negócio que fica no BO, não no Controller
        Random random = new Random();
        List<Integer> resultados = new ArrayList<>();
        for (int i = 0; i < dto.getQtd(); i++) {
            resultados.add(random.nextInt(dto.getFaces()) + 1);
        }

        int somaDados = resultados.stream().mapToInt(Integer::intValue).sum();
        int total     = somaDados + dto.getBonus();

        String notacao = dto.getQtd() + "d" + dto.getFaces();
        if (dto.getBonus() > 0) notacao += "+" + dto.getBonus();
        if (dto.getBonus() < 0) notacao += dto.getBonus();

        // Monta a Entity para persistir no banco
        Rolagem rolagem = new Rolagem();
        rolagem.setUsuario(usuario);
        rolagem.setNotacao(notacao);
        rolagem.setQtd(dto.getQtd());
        rolagem.setFaces(dto.getFaces());
        rolagem.setBonus(dto.getBonus());
        rolagem.setResultados(resultados);
        rolagem.setSomaDados(somaDados);
        rolagem.setTotal(total);
        rolagem.setDataHora(LocalDateTime.now());

        rolagemDAO.insert(rolagem);

        // Converte Entity → DTO para devolver ao front
        RolagemDTO resposta = entidadeParaDTO(rolagem);
        return Response.ok(resposta).build();
    }

    public Response listarPorUsuario(String emailLogado, Integer usuarioId) {
        Usuario eu = usuarioDAO.buscarPorEmail(emailLogado);
        if (eu == null) {
            return Response.status(Response.Status.UNAUTHORIZED).build();
        }
        // Sem isso, trocar o número na URL mostraria o histórico dos outros
        if (!eu.getId().equals(usuarioId)) {
            return Response.status(Response.Status.FORBIDDEN).build();
        }

        List<Rolagem> rolagens = rolagemDAO.listarPorUsuario(usuarioId);

        List<RolagemDTO> dtos = rolagens.stream()
                .map(this::entidadeParaDTO)
                .collect(Collectors.toList());

        return Response.ok(dtos).build();
    }

    // Converte Rolagem entity → RolagemDTO
    // dataHora.toString() produz formato ISO (ex: "2026-09-28T10:30:00")
    // compatível com new Date() no JavaScript
    private RolagemDTO entidadeParaDTO(Rolagem r) {
        RolagemDTO dto = new RolagemDTO();
        dto.setUsuarioId(r.getUsuario().getId());
        dto.setNotacao(r.getNotacao());
        dto.setQtd(r.getQtd());
        dto.setFaces(r.getFaces());
        dto.setBonus(r.getBonus());
        dto.setResultados(r.getResultados());
        dto.setSomaDados(r.getSomaDados());
        dto.setTotal(r.getTotal());
        dto.setDataHora(r.getDataHora().toString());
        return dto;
    }
}