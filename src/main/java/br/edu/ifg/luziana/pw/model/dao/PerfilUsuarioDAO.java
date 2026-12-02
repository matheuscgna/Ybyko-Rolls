package br.edu.ifg.luziana.pw.model.dao;

import br.edu.ifg.luziana.pw.model.entity.PerfilUsuario;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;

import java.util.List;

@RequestScoped
public class PerfilUsuarioDAO {

    @Inject
    EntityManager entityManager;

    @Transactional
    public void insert(PerfilUsuario entity) { entityManager.persist(entity); }

    @Transactional
    public void update(PerfilUsuario entity) { entityManager.merge(entity); }

    @Transactional
    public void delete(PerfilUsuario entity) { entityManager.remove(entity); }

    // Busca o perfil pelo nome — usado pelo UsuarioDAO ao cadastrar
    // JPQL usa o nome da classe Java (PerfilUsuario), não da tabela (perfil_usuario)
    public PerfilUsuario buscarPorNome(String nome) {
        String jpql = "FROM PerfilUsuario p WHERE p.nome = :nome";
        List<PerfilUsuario> resultado = entityManager
                .createQuery(jpql, PerfilUsuario.class)
                .setParameter("nome", nome)
                .getResultList();
        return resultado.isEmpty() ? null : resultado.get(0);
    }
}