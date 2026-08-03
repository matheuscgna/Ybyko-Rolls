package br.edu.ifg.luziana.pw.model.dto;

// Este DTO é a resposta do servidor para o front.
// Por que adicionar 'perfil' ao DTO do professor?
// Nosso projeto precisa saber se o usuário é "player" ou "admin"
// para controlar o acesso à página de Auditoria.
// O front chama getUsuarioLogado().perfil para isso.
public class UsuarioDTO {

    private Integer id;
    private String  nome;
    private String  email;
    private String  perfil; // "player" ou "admin"

    public UsuarioDTO() {
        id     = 0;
        nome   = "";
        email  = "";
        perfil = "player";
    }

    public UsuarioDTO(Integer id, String nome, String email, String perfil) {
        this.id     = id;
        this.nome   = nome;
        this.email  = email;
        this.perfil = perfil;
    }

    public Integer getId()    { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getNome()   { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getEmail()  { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPerfil() { return perfil; }
    public void setPerfil(String perfil) { this.perfil = perfil; }
}