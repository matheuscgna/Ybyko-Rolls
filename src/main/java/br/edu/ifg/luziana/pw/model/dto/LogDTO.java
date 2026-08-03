package br.edu.ifg.luziana.pw.model.dto;

// LogDTO é usado nos dois sentidos:
// → Entrada: front envia quando registrarLog() é chamado
// ← Saída:   servidor devolve a lista para a página de auditoria
public class LogDTO {

    private Integer id;
    private String  usuario;    // nome de quem fez a ação
    private Integer usuarioId;  // id de quem fez a ação
    private String  acao;       // ex: "Login: demo@rpg.com"
    private String  dataHora;   // formato ISO — compatível com new Date() no JS

    // Construtor vazio obrigatório para o Jackson desserializar o JSON recebido
    public LogDTO() {
        usuario   = "";
        acao      = "";
        dataHora  = "";
    }

    public LogDTO(Integer id, String usuario, Integer usuarioId,
                  String acao, String dataHora) {
        this.id         = id;
        this.usuario    = usuario;
        this.usuarioId  = usuarioId;
        this.acao       = acao;
        this.dataHora   = dataHora;
    }

    public Integer getId()              { return id; }
    public void setId(Integer id)       { this.id = id; }

    public String getUsuario()                  { return usuario; }
    public void setUsuario(String usuario)      { this.usuario = usuario; }

    public Integer getUsuarioId()                   { return usuarioId; }
    public void setUsuarioId(Integer usuarioId)     { this.usuarioId = usuarioId; }

    public String getAcao()                 { return acao; }
    public void setAcao(String acao)        { this.acao = acao; }

    public String getDataHora()                 { return dataHora; }
    public void setDataHora(String dataHora)    { this.dataHora = dataHora; }
}