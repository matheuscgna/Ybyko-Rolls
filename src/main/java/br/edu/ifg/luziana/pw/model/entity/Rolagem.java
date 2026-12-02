package br.edu.ifg.luziana.pw.model.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "rolagem")
public class Rolagem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // Relacionamento com Usuario — cada rolagem pertence a um usuário.
    @ManyToOne
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    private String        notacao;   // ex: "2d6+3"
    private int           qtd;
    private int           faces;
    private int           bonus;
    private int           somaDados;
    private int           total;
    private LocalDateTime dataHora;

    // Por que @ElementCollection e não uma coluna simples?
    // JPA não sabe salvar List<Integer> em uma única coluna.
    // @ElementCollection instrui o JPA a criar uma tabela separada
    // "rolagem_resultados" com duas colunas: rolagem_id e valor.
    // Para uma rolagem 3d6 que deu [2, 5, 3], essa tabela terá 3 linhas.
    @ElementCollection
    @CollectionTable(
            name = "rolagem_resultados",
            joinColumns = @JoinColumn(name = "rolagem_id")
    )
    @Column(name = "valor")
    private List<Integer> resultados;

    public Rolagem() {}

    public Integer getId()                          { return id; }
    public void setId(Integer id)                   { this.id = id; }
    public Usuario getUsuario()                     { return usuario; }
    public void setUsuario(Usuario usuario)         { this.usuario = usuario; }
    public String getNotacao()                      { return notacao; }
    public void setNotacao(String notacao)          { this.notacao = notacao; }
    public int getQtd()                             { return qtd; }
    public void setQtd(int qtd)                     { this.qtd = qtd; }
    public int getFaces()                           { return faces; }
    public void setFaces(int faces)                 { this.faces = faces; }
    public int getBonus()                           { return bonus; }
    public void setBonus(int bonus)                 { this.bonus = bonus; }
    public int getSomaDados()                       { return somaDados; }
    public void setSomaDados(int somaDados)         { this.somaDados = somaDados; }
    public int getTotal()                           { return total; }
    public void setTotal(int total)                 { this.total = total; }
    public LocalDateTime getDataHora()              { return dataHora; }
    public void setDataHora(LocalDateTime dataHora) { this.dataHora = dataHora; }
    public List<Integer> getResultados()            { return resultados; }
    public void setResultados(List<Integer> r)      { this.resultados = r; }
}