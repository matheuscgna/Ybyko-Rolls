package br.edu.ifg.luziana.pw.model.dto;

// DTO de entrada: o "formulário" que o front envia ao pedir a troca de cargo.
// O id do ALVO não vai aqui, vai na URL (PUT /usuario/{id}/perfil).
// Regra REST: o recurso afetado fica na URL, os dados da mudança no corpo.
public class AlterarPerfilDTO {

    private Integer solicitanteId; // quem está pedindo (deve ser admin)
    private String  novoPerfil;    // "admin" ou "player"

    // Construtor vazio obrigatório: o Jackson usa para montar o objeto a partir do JSON
    public AlterarPerfilDTO() {}

    public Integer getSolicitanteId()                   { return solicitanteId; }
    public void setSolicitanteId(Integer solicitanteId) { this.solicitanteId = solicitanteId; }

    public String getNovoPerfil()                       { return novoPerfil; }
    public void setNovoPerfil(String novoPerfil)        { this.novoPerfil = novoPerfil; }
}