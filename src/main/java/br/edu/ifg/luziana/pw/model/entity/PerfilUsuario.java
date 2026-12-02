package br.edu.ifg.luziana.pw.model.entity;

import jakarta.persistence.*;

// @Entity diz ao JPA que esta classe representa uma tabela no banco.
// @Table define o nome exato da tabela e suas constraints.
@Entity
@Table(name = "perfil_usuario", uniqueConstraints = {
        @UniqueConstraint(columnNames = "nome", name = "perfil_usuario_nome_uk")
})
public class PerfilUsuario {

    // @Id marca a chave primária.
    // @GeneratedValue com IDENTITY deixa o SQL Server gerar o ID automaticamente
    // (equivalente ao IDENTITY(1,1) do SQL Server).
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String nome; // "player" ou "admin"

    public PerfilUsuario() {}

    public PerfilUsuario(String nome) {
        this.nome = nome;
    }

    public Integer getId()            { return id; }
    public void setId(Integer id)     { this.id = id; }
    public String getNome()           { return nome; }
    public void setNome(String nome)  { this.nome = nome; }
}