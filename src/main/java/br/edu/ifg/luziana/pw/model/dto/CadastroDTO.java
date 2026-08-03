package br.edu.ifg.luziana.pw.model.dto;

// Por que um DTO separado para cadastro e não reutilizar AutenticacaoDTO?
// Boa prática: cada DTO representa um contrato específico.
// Cadastro tem "nome"; login não tem. Se usarmos o mesmo DTO  para os dois, um campo sempre ficaria nulo — confuso e frágil.
public class CadastroDTO {

    private String nome;
    private String email;
    private String senha;

    // Por que não incluir "aceitarTermos" aqui?
    // A aceitação de termos é uma validação de INTERFACE (front-end).
    // O servidor não precisa conhecê-la — ele apenas recebe dados válidos.
    // Validações de negócio (e-mail duplicado, senha fraca) ficam no back.

    public CadastroDTO() {
        nome  = "";
        email = "";
        senha = "";
    }

    public CadastroDTO(String nome, String email, String senha) {
        this.nome  = nome;
        this.email = email;
        this.senha = senha;
    }

    public String getNome()  { return nome; }
    public void setNome(String nome)   { this.nome = nome; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getSenha() { return senha; }
    public void setSenha(String senha) { this.senha = senha; }
}