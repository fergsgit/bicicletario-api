package com.unisales.bicicletario.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "RESERVA")
public class Reserva {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // CORREÇÃO: Mudado de LAZY para EAGER
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    // CORREÇÃO: Mudado de LAZY para EAGER
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "vaga_id", nullable = false)
    private Vaga vaga;

    @Column(name = "data_hora_reserva", nullable = false)
    private LocalDateTime dataHoraReserva = LocalDateTime.now();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusReserva status = StatusReserva.PENDENTE; 

    @Column(name = "qr_code_acesso", unique = true)
    private String qrCodeAcesso;

    @Column(name = "qr_code_saida", unique = true)
    private String qrCodeSaida;

    @Column(name = "data_hora_acesso")
    private LocalDateTime dataHoraAcesso;

    @Column(name = "data_hora_saida")
    private LocalDateTime dataHoraSaida;

    public Reserva() {}

    public Reserva(Usuario usuario, Vaga vaga, String qrCodeAcesso, String qrCodeSaida) {
        this.usuario = usuario;
        this.vaga = vaga;
        this.qrCodeAcesso = qrCodeAcesso;
        this.qrCodeSaida = qrCodeSaida;
        this.dataHoraReserva = LocalDateTime.now();
        this.status = StatusReserva.PENDENTE;
    }

    // Getters e Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }
    public Vaga getVaga() { return vaga; }
    public void setVaga(Vaga vaga) { this.vaga = vaga; }
    public LocalDateTime getDataHoraReserva() { return dataHoraReserva; }
    public void setDataHoraReserva(LocalDateTime dataHoraReserva) { this.dataHoraReserva = dataHoraReserva; }
    public StatusReserva getStatus() { return status; }
    public void setStatus(StatusReserva status) { this.status = status; }
    public String getQrCodeAcesso() { return qrCodeAcesso; }
    public void setQrCodeAcesso(String qrCodeAcesso) { this.qrCodeAcesso = qrCodeAcesso; }
    public LocalDateTime getDataHoraAcesso() { return dataHoraAcesso; }
    public void setDataHoraAcesso(LocalDateTime dataHoraAcesso) { this.dataHoraAcesso = dataHoraAcesso; }
    public String getQrCodeSaida() { return qrCodeSaida; }
    public void setQrCodeSaida(String qrCodeSaida) { this.qrCodeSaida = qrCodeSaida; }
    public LocalDateTime getDataHoraSaida() { return dataHoraSaida; }
    public void setDataHoraSaida(LocalDateTime dataHoraSaida) { this.dataHoraSaida = dataHoraSaida; }
}