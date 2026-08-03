package br.edu.ifg.luziana.pw.model.dto;

// Por que DTO e não a Entity diretamente?
// O DTO é um "envelope" de transporte. Ele carrega APENAS
// o que o front precisa enviar, sem expor estrutura de banco.
// Assim, se a Entity mudar, o contrato com o front não quebra.
public class AutenticacaoDTO {

    private String email;
    private String senha;

    // Construtor vazio obrigatório: o JAX-RS usa reflexão para
    // desserializar o JSON recebido. Sem ele, vai lançar erro.
    public AutenticacaoDTO() {
        email = "";
        senha = "";
    }

    public AutenticacaoDTO(String email, String senha) {
        this.email = email;
        this.senha = senha;
    }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getSenha() { return senha; }
    public void setSenha(String senha) { this.senha = senha; }
}