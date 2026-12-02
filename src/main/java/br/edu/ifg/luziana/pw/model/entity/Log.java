package br.edu.ifg.luziana.pw.model.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

// Por que "log_auditoria" e não "log"?
// LOG é palavra reservada no SQL Server.
// Usar "log" como nome de tabela causaria erro no banco.
@Entity
@Table(name = "log_auditoria")
public class Log {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String        usuario;   // nome — armazenado direto, log é imutável
    private Integer       usuarioId;
    private String        acao;
    private LocalDateTime dataHora;

    // Por que Log não tem @ManyToOne para Usuario?
    // Logs de auditoria são registros históricos imutáveis.
    // Se um usuário for deletado, os logs dele devem continuar existindo.
    // Armazenar o nome e ID diretamente evita dependência de chave estrangeira.

    public Log() {}

    public Integer getId()                          { return id; }
    public void setId(Integer id)                   { this.id = id; }
    public String getUsuario()                      { return usuario; }
    public void setUsuario(String usuario)          { this.usuario = usuario; }
    public Integer getUsuarioId()                   { return usuarioId; }
    public void setUsuarioId(Integer usuarioId)     { this.usuarioId = usuarioId; }
    public String getAcao()                         { return acao; }
    public void setAcao(String acao)                { this.acao = acao; }
    public LocalDateTime getDataHora()              { return dataHora; }
    public void setDataHora(LocalDateTime dataHora) { this.dataHora = dataHora; }
}