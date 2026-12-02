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
import io.smallrye.jwt.build.Jwt;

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

    // @Transactional no BO, e não só nos DAOs, faz a troca de cargo e o log
// acontecerem numa transação só: ou gravam os dois, ou nenhum.
// Sem isso, a troca poderia ser salva e o log falhar, deixando uma mudança
// de poder sem rastro, o pior cenário para um sistema de auditoria.
    @Transactional
    public Response alterarPerfil(String emailLogado, Integer alvoId, AlterarPerfilDTO dto) {

        // 1. Quem pede vem do TOKEN, não do corpo da requisição
        Usuario solicitante = usuarioDAO.buscarPorEmail(emailLogado);
        if (solicitante == null) {
            return Response.status(Response.Status.UNAUTHORIZED).build();
        }

        // 2. Segunda porta: o cargo é conferido NO BANCO
        if (!"admin".equals(solicitante.getPerfil().getNome())) {
            return Response.status(Response.Status.FORBIDDEN).build();
        }

        // 3. O cargo pedido existe?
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

        // 5. Regra do último admin
        if ("admin".equals(perfilAnterior) && usuarioDAO.contarPorPerfil("admin") <= 1) {
            return Response.status(Response.Status.CONFLICT).build();
        }

        // 6. Aplica a mudança
        alvo.setPerfil(novoPerfil);
        usuarioDAO.update(alvo);

        // 7. Log gravado pelo servidor, na mesma transação
        Log log = new Log();
        log.setUsuario(solicitante.getNome());
        log.setUsuarioId(solicitante.getId());
        log.setAcao("Perfil alterado: " + alvo.getEmail() + " " + perfilAnterior
                + " → " + novoNome + " (por " + solicitante.getEmail() + ")");
        log.setDataHora(LocalDateTime.now());
        logDAO.insert(log);

        // 8. Se o admin mudou o PRÓPRIO cargo, o token dele ficou desatualizado.
        // Reemitimos: o ResponseFilter troca o cookie. O token dos OUTROS usuários
        // não dá para renovar daqui, ele só expira sozinho.
        Response.ResponseBuilder resposta = Response.ok(entidadeParaDTO(alvo));
        if (alvo.getId().equals(solicitante.getId())) {
            resposta.header("jwt-token", gerarToken(alvo));
        }
        return resposta.build();
    }

    // Gera o JWT de um usuário. O papel vem do BANCO e fica em minúsculas
// ("admin"/"player"), igual ao @RolesAllowed dos controllers.
    private String gerarToken(Usuario u) {
        return Jwt
                .upn(u.getEmail())
                .groups(u.getPerfil().getNome())
                .claim("id", u.getId())
                .claim("nome", u.getNome())
                .sign();
    }


    // Metodo privado de conversão — usado por autenticar() e cadastrar()
    // Por que metodo separado? Evita repetição (DRY) e centraliza a conversão
    private UsuarioDTO entidadeParaDTO(Usuario u) {
        return new UsuarioDTO(
                u.getId(),
                u.getNome(),
                u.getEmail(),
                u.getPerfil().getNome()
                // senha propositalmente omitida — nunca trafega de volta ao front
        );
    }
    // Devolve os dados ATUAIS do banco de quem está logado.
// Como o cookie é HttpOnly, o front não o lê. Pergunta ao servidor.
    public Response sessao(String emailLogado) {
        Usuario eu = usuarioDAO.buscarPorEmail(emailLogado);
        if (eu == null) {
            return Response.status(Response.Status.UNAUTHORIZED).build();
        }
        return Response.ok(entidadeParaDTO(eu)).build();
    }

    public Response autenticar(AutenticacaoDTO dto) {
        Usuario usuario = usuarioDAO.buscarPorEmailSenha(dto.getEmail(), dto.getSenha());
        if (usuario == null) {
            return Response.status(Response.Status.UNAUTHORIZED).build();
        }
        return Response.ok(entidadeParaDTO(usuario))
                .header("jwt-token", gerarToken(usuario))
                .build();
    }
    public Response cadastrar(CadastroDTO dto) {
        // Regra de negócio: email único
        if (usuarioDAO.emailExiste(dto.getEmail())) {
            return Response.status(Response.Status.CONFLICT).build();
        }
        return null;
    }

    public Response listar() {
        // listarTodos() já devolve List<UsuarioDTO> via JPQL com construtor
        List<UsuarioDTO> usuarios = usuarioDAO.listarTodos();
        return Response.ok(usuarios).build();
    }


}