package br.edu.ifg.luziana.pw.model.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "usuario", uniqueConstraints = {
        // Garante que não existam dois usuários com o mesmo e-mail no banco.
        // Isso complementa a validação que já fazemos no UsuarioBO.
        @UniqueConstraint(columnNames = "email", name = "usuario_email_uk")
})
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String nome;
    private String email;
    private String senha;

    // @ManyToOne: muitos usuários podem ter o mesmo perfil (player ou admin).
    // @JoinColumn: cria a coluna "perfil_id" como chave estrangeira na tabela usuario,
    // apontando para o id da tabela perfil_usuario.
    @ManyToOne
    @JoinColumn(name = "perfil_id", nullable = false)
    private PerfilUsuario perfil;

    public Usuario() {}

    public Integer getId()                        { return id; }
    public void setId(Integer id)                 { this.id = id; }
    public String getNome()                       { return nome; }
    public void setNome(String nome)              { this.nome = nome; }
    public String getEmail()                      { return email; }
    public void setEmail(String email)            { this.email = email; }
    public String getSenha()                      { return senha; }
    public void setSenha(String senha)            { this.senha = senha; }
    public PerfilUsuario getPerfil()              { return perfil; }
    public void setPerfil(PerfilUsuario perfil)   { this.perfil = perfil; }
}