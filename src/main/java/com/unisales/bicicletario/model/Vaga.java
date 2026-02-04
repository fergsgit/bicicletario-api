package com.unisales.bicicletario.model;

import jakarta.persistence.*;

/**
 * Representa o Bean (Entidade) Vaga.
 * Mapeada para a tabela 'VAGA' no banco de dados.
 */
@Entity
@Table(name = "VAGA")
public class Vaga {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "numero_vaga", nullable = false, unique = true)
    private String numeroVaga;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusVaga status = StatusVaga.LIVRE;

    // CORREÇÃO: Mudado de LAZY para EAGER para evitar erro de JSON ao listar
    @ManyToOne(fetch = FetchType.EAGER) 
    @JoinColumn(name = "usuario_ocupante_id", nullable = true)
    private Usuario usuarioOcupante;

    public Vaga() {}

    public Vaga(String numeroVaga, StatusVaga status) {
        this.numeroVaga = numeroVaga;
        this.status = status;
    }

    // Getters e Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNumeroVaga() { return numeroVaga; }
    public void setNumeroVaga(String numeroVaga) { this.numeroVaga = numeroVaga; }
    public StatusVaga getStatus() { return status; }
    public void setStatus(StatusVaga status) { this.status = status; }
    public Usuario getUsuarioOcupante() { return usuarioOcupante; }
    public void setUsuarioOcupante(Usuario usuarioOcupante) { this.usuarioOcupante = usuarioOcupante; }
}