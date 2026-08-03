package br.edu.ifg.luziana.pw.controller;

import br.edu.ifg.luziana.pw.model.dto.RolagemDTO;
import io.quarkus.qute.CheckedTemplate;
import io.quarkus.qute.TemplateInstance;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Path("/rolagem")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class RolagemController {

    @CheckedTemplate
    public static class Templates {
        public static native TemplateInstance rolagem();
    }

    // Página HTML
    @GET
    @Produces(MediaType.TEXT_HTML)
    public TemplateInstance rolagem() {
        return Templates.rolagem();
    }

    // === ENDPOINT PRINCIPAL ===
    @POST
    public Response realizarRolagem(RolagemDTO dto) {

        // Validações básicas
        if (dto.getQtd() < 1 || dto.getQtd() > 20) {
            return Response.status(400).entity("Quantidade inválida").build();
        }
        if (dto.getFaces() < 2) {
            return Response.status(400).entity("Número de faces inválido").build();
        }

        Random random = new Random();
        List<Integer> resultados = new ArrayList<>();

        // Gera os resultados dos dados
        for (int i = 0; i < dto.getQtd(); i++) {
            int valor = random.nextInt(dto.getFaces()) + 1;
            resultados.add(valor);
        }

        int somaDados = resultados.stream().mapToInt(Integer::intValue).sum();
        int total = somaDados + dto.getBonus();

        // Monta a notação (ex: 3d6+2)
        String notacao = dto.getQtd() + "d" + dto.getFaces();
        if (dto.getBonus() > 0) notacao += "+" + dto.getBonus();
        else if (dto.getBonus() < 0) notacao += dto.getBonus();

        // Preenche o DTO com os resultados
        dto.setResultados(resultados);
        dto.setSomaDados(somaDados);
        dto.setTotal(total);
        dto.setNotacao(notacao);
        dto.setDataHora(LocalDateTime.now());

        // Aqui você pode salvar no banco depois...

        return Response.ok(dto).build(); // devolve tudo pro frontend
    }
}