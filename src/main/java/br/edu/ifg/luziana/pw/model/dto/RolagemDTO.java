package br.edu.ifg.luziana.pw.model.dto;

import java.time.LocalDateTime;
import java.util.List;

public class RolagemDTO {

    private Long usuarioId;
    private int qtd;
    private int faces;
    private int bonus;

    // Campos que o backend vai calcular e devolver
    private String notacao;
    private List<Integer> resultados;
    private int somaDados;
    private int total;
    private LocalDateTime dataHora;

    // Construtor vazio obrigatório
    public RolagemDTO() {

    }

    // Getters e Setters
    public Long getUsuarioId() { return usuarioId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }

    public int getQtd() { return qtd; }
    public void setQtd(int qtd) { this.qtd = qtd; }

    public int getFaces() { return faces; }
    public void setFaces(int faces) { this.faces = faces; }

    public int getBonus() { return bonus; }
    public void setBonus(int bonus) { this.bonus = bonus; }

    public String getNotacao() { return notacao; }
    public void setNotacao(String notacao) { this.notacao = notacao; }

    public List<Integer> getResultados() { return resultados; }
    public void setResultados(List<Integer> resultados) { this.resultados = resultados; }

    public int getSomaDados() { return somaDados; }
    public void setSomaDados(int somaDados) { this.somaDados = somaDados; }

    public int getTotal() { return total; }
    public void setTotal(int total) { this.total = total; }

    public LocalDateTime getDataHora() { return dataHora; }
    public void setDataHora(LocalDateTime dataHora) { this.dataHora = dataHora; }
}