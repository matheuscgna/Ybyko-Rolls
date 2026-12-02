package br.edu.ifg.luziana.pw.model.dao;

import br.edu.ifg.luziana.pw.model.dto.UsuarioDTO;
import br.edu.ifg.luziana.pw.model.entity.Usuario;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;

import java.util.List;

@RequestScoped
public class UsuarioDAO {

    @Inject
    EntityManager entityManager;

    // @Transactional garante que o INSERT só efetiva se não houver erro.
    // Sem essa anotação, persist() lança exceção pois não há transação ativa.
    @Transactional
    public void insert(Usuario entity) { entityManager.persist(entity); }

    // Busca o usuário pelo email e senha — usado pelo UsuarioBO.autenticar()
    // Retorna null se não encontrar, evitando NoResultException
    // JOIN FETCH garante que perfil seja carregado junto — evita LazyInitializationException
    public Usuario buscarPorEmailSenha(String email, String senha) {
        String jpql = "FROM Usuario u JOIN FETCH u.perfil WHERE u.email = :email AND u.senha = :senha";
        List<Usuario> resultado = entityManager
                .createQuery(jpql, Usuario.class)
                .setParameter("email", email)
                .setParameter("senha", senha)
                .getResultList();
        return resultado.isEmpty() ? null : resultado.get(0);
    }

    // Verifica se o email já existe — usado pelo UsuarioBO.cadastrar()
    public boolean emailExiste(String email) {
        String jpql = "SELECT COUNT(u) FROM Usuario u WHERE u.email = :email";
        Long count = entityManager
                .createQuery(jpql, Long.class)
                .setParameter("email", email)
                .getSingleResult();
        return count > 0;
    }

    // Recebe o e-mail vindo do token. O guarda contra null evita
// consultar o banco quando a chamada é anônima.
    public Usuario buscarPorEmail(String email) {
        if (email == null) return null;
        String jpql = "FROM Usuario u JOIN FETCH u.perfil WHERE u.email = :email";
        List<Usuario> resultado = entityManager
                .createQuery(jpql, Usuario.class)
                .setParameter("email", email)
                .getResultList();
        return resultado.isEmpty() ? null : resultado.get(0);
    }

    // Seguindo o padrão do professor: JPQL com construtor do DTO
    // u.perfil.nome acessa o nome do PerfilUsuario relacionado via JOIN implícito
    public List<UsuarioDTO> listarTodos() {
        String jpql = """
            SELECT new br.edu.ifg.luziana.pw.model.dto.UsuarioDTO(
                u.id, u.nome, u.email, u.perfil.nome
            )
            FROM Usuario u
            """;
        return entityManager.createQuery(jpql, UsuarioDTO.class).getResultList();
    }

    public Usuario buscarPorId(Integer id) {
        return entityManager.find(Usuario.class, id);
    }

// UPDATE: seguindo o padrão do professor (merge).
// @Transactional é obrigatório: sem transação, o Hibernate não grava a alteração.
    @Transactional
    public void update(Usuario entity) {
        entityManager.merge(entity);
    }

// Conta quantos usuários têm um perfil. Usado na regra do "último admin".
// COUNT devolve Long, não int. Por isso o tipo é Long.
    public long contarPorPerfil(String nomePerfil) {
        String jpql = "SELECT COUNT(u) FROM Usuario u WHERE u.perfil.nome = :perfil";
        return entityManager
                .createQuery(jpql, Long.class)
                .setParameter("perfil", nomePerfil)
                .getSingleResult();
    }
}