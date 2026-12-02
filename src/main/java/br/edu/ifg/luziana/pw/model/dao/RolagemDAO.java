package br.edu.ifg.luziana.pw.model.dao;

import br.edu.ifg.luziana.pw.model.entity.Rolagem;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;


import java.util.List;

@RequestScoped
public class RolagemDAO {

    @Inject
    EntityManager entityManager;

    @Transactional
    public void insert(Rolagem entity) { entityManager.persist(entity); }

    // Por que retorna List<Rolagem> (entity) em vez de List<RolagemDTO>?
    // RolagemDTO tem List<Integer> resultados, que vem de @ElementCollection.
    // JPQL não consegue popular uma lista dentro de um construtor DTO.
    // O BO recebe a entity e converte para DTO com os resultados já carregados.
    // JOIN FETCH r.resultados carrega a lista do @ElementCollection na mesma query
    // sem isso, acessar r.getResultados() fora da transação lança LazyInitializationException


    public List<Rolagem> listarPorUsuario(Integer usuarioId) {
        String jpql = """
        SELECT DISTINCT r FROM Rolagem r
        JOIN FETCH r.resultados
        WHERE r.usuario.id = :usuarioId
        ORDER BY r.dataHora DESC
        """;
        return entityManager
                .createQuery(jpql, Rolagem.class)
                .setParameter("usuarioId", usuarioId)
                .getResultList();
    }
}