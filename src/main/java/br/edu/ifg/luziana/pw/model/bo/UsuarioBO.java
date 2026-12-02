package br.edu.ifg.luziana.pw.model.bo;

import br.edu.ifg.luziana.pw.model.dao.PerfilUsuarioDAO;
import br.edu.ifg.luziana.pw.model.dao.UsuarioDAO;
import br.edu.ifg.luziana.pw.model.dto.AutenticacaoDTO;
import br.edu.ifg.luziana.pw.model.dto.CadastroDTO;
import br.edu.ifg.luziana.pw.model.dto.UsuarioDTO;
import br.edu.ifg.luziana.pw.model.entity.PerfilUsuario;
import br.edu.ifg.luziana.pw.model.entity.Usuario;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.core.Response;
import br.edu.ifg.luziana.pw.model.dao.LogDAO;
import br.edu.ifg.luziana.pw.model.dto.AlterarPerfilDTO;
import br.edu.ifg.luziana.pw.model.entity.Log;
import jakarta.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@RequestScoped
public class UsuarioBO {

    // O BO injeta os DAOs que precisa — ele nunca acessa o EntityManager diretamente
    @Inject
    UsuarioDAO usuarioDAO;

    @Inject
    PerfilUsuarioDAO perfilDAO;

    // dentro da classe, junto dos outros @Inject:
    @Inject
    LogDAO logDAO;

    public Response autenticar(AutenticacaoDTO dto) {

        // Regra de negócio: delega a busca ao DAO
        Usuario usuario = usuarioDAO.buscarPorEmailSenha(dto.getEmail(), dto.getSenha());

        if (usuario == null) {
            return Response.status(Response.Status.UNAUTHORIZED).build();
        }

        // Converte Entity → DTO para não expor a senha ao front
        UsuarioDTO resposta = entidadeParaDTO(usuario);
        return Response.ok(resposta).build();
    }

    public Response cadastrar(CadastroDTO dto) {

        // Regra de negócio: email único
        if (usuarioDAO.emailExiste(dto.getEmail())) {
            return Response.status(Response.Status.CONFLICT).build();
        }

        // Busca o perfil "player" no banco — inserido pelo import.sql
        PerfilUsuario perfil = perfilDAO.buscarPorNome("player");
        if (perfil == null) {
            // Proteção: se o banco não foi inicializado com os perfis
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("Perfil 'player' não encontrado no banco").build();
        }

        // Monta a Entity com os dados do DTO
        Usuario novoUsuario = new Usuario();
        novoUsuario.setNome(dto.getNome());
        novoUsuario.setEmail(dto.getEmail());
        novoUsuario.setSenha(dto.getSenha());
        novoUsuario.setPerfil(perfil);

        usuarioDAO.insert(novoUsuario);

        // Converte Entity → DTO para devolver ao front
        UsuarioDTO resposta = entidadeParaDTO(novoUsuario);
        return Response.status(Response.Status.CREATED).entity(resposta).build();
    }

    public Response listar() {
        // listarTodos() já devolve List<UsuarioDTO> via JPQL com construtor
        List<UsuarioDTO> usuarios = usuarioDAO.listarTodos();
        return Response.ok(usuarios).build();
    }

    // Método privado de conversão — usado por autenticar() e cadastrar()
    // Por que método separado? Evita repetição (DRY) e centraliza a conversão
    private UsuarioDTO entidadeParaDTO(Usuario u) {
        return new UsuarioDTO(
                u.getId(),
                u.getNome(),
                u.getEmail(),
                u.getPerfil().getNome()
                // senha propositalmente omitida — nunca trafega de volta ao front
        );
    }


    // @Transactional no BO, e não só nos DAOs, faz a troca de cargo e o log
// acontecerem numa transação só: ou gravam os dois, ou nenhum.
// Sem isso, a troca poderia ser salva e o log falhar, deixando uma mudança
// de poder sem rastro, o pior cenário para um sistema de auditoria.
    @Transactional
    public Response alterarPerfil(Integer alvoId, AlterarPerfilDTO dto) {

        // 1. Quem pede existe? Se o id vier nulo, o find() do JPA lançaria exceção.
        if (dto.getSolicitanteId() == null) {
            return Response.status(Response.Status.UNAUTHORIZED).build();
        }
        Usuario solicitante = usuarioDAO.buscarPorId(dto.getSolicitanteId());
        if (solicitante == null) {
            return Response.status(Response.Status.UNAUTHORIZED).build();
        }

        // 2. Quem pede é admin? A checagem é feita NO BANCO, não no que o front diz.
        // Esconder o botão no front é só UX. Esta linha é a segurança de verdade.
        if (!"admin".equals(solicitante.getPerfil().getNome())) {
            return Response.status(Response.Status.FORBIDDEN).build(); // 403
        }

        // 3. O cargo pedido é um dos dois que existem?
        String novoNome = dto.getNovoPerfil();
        if (!"admin".equals(novoNome) && !"player".equals(novoNome)) {
            return Response.status(Response.Status.BAD_REQUEST).build();
        }
        PerfilUsuario novoPerfil = perfilDAO.buscarPorNome(novoNome);
        if (novoPerfil == null) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR).build();
        }

        // 4. O alvo existe e realmente muda de cargo?
        Usuario alvo = usuarioDAO.buscarPorId(alvoId);
        if (alvo == null) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }
        String perfilAnterior = alvo.getPerfil().getNome();
        if (perfilAnterior.equals(novoNome)) {
            return Response.status(Response.Status.BAD_REQUEST).build();
        }

        // 5. Regra do último admin: rebaixar um admin exige que sobre outro.
        if ("admin".equals(perfilAnterior) && usuarioDAO.contarPorPerfil("admin") <= 1) {
            return Response.status(Response.Status.CONFLICT).build(); // 409
        }

        // 6. Aplica a mudança
        alvo.setPerfil(novoPerfil);
        usuarioDAO.update(alvo);

        // 7. Registra no log: quem deu/tirou poder de quem.
        // O log é gravado pelo SERVIDOR, então o front não consegue omiti-lo.
        Log log = new Log();
        log.setUsuario(solicitante.getNome());
        log.setUsuarioId(solicitante.getId());
        log.setAcao("Perfil alterado: " + alvo.getEmail() + " " + perfilAnterior
                + " → " + novoNome + " (por " + solicitante.getEmail() + ")");
        log.setDataHora(LocalDateTime.now());
        logDAO.insert(log);

        return Response.ok(entidadeParaDTO(alvo)).build();
    }
}