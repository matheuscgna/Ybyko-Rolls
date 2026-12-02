package br.edu.ifg.luziana.pw.model.dao;

import br.edu.ifg.luziana.pw.model.entity.Log;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;

import java.util.List;

@RequestScoped
public class LogDAO {

    @Inject
    EntityManager entityManager;

    @Transactional
    public void insert(Log entity) { entityManager.persist(entity); }

    // Por que retorna List<Log> (entity) em vez de List<LogDTO>?
    // Log tem LocalDateTime, e JPQL não converte LocalDateTime para String
    // diretamente no construtor. O BO converte dataHora.toString() ao montar o DTO.
    public List<Log> listarTodos() {
        String jpql = "FROM Log l ORDER BY l.dataHora DESC";
        return entityManager
                .createQuery(jpql, Log.class)
                .getResultList();
    }
}