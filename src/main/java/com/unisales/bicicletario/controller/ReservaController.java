package com.unisales.bicicletario.controller;

import com.unisales.bicicletario.model.Reserva;
import com.unisales.bicicletario.service.ReservaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/reservas")
public class ReservaController {

    @Autowired
    private ReservaService reservaService;

    // Criar nova reserva
    @PostMapping
    public ResponseEntity<?> criarReserva(@RequestBody Map<String, Long> payload) {
        try {
            Long usuarioId = Long.valueOf(payload.get("usuarioId"));
            Reserva reserva = reservaService.criarReserva(usuarioId);
            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "mensagem", "Reserva criada com sucesso!",
                "qrCodeAcesso", reserva.getQrCodeAcesso(),
                "dataHoraReserva", reserva.getDataHoraReserva()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    // Buscar status/reserva ativa do usuário
    @GetMapping("/ativa/{usuarioId}")
    public ResponseEntity<?> getReservaAtivaPorUsuario(@PathVariable Long usuarioId) {
        Optional<Reserva> reserva = reservaService.buscarReservaAtivaPorUsuario(usuarioId);

        if (reserva.isEmpty()) {
            return ResponseEntity.noContent().build(); // 204 No Content se não tiver nada
        }
        
        Reserva r = reserva.get();
        return ResponseEntity.ok(Map.of(
            "reservaId", r.getId(),
            "qrCodeAcesso", r.getQrCodeAcesso() != null ? r.getQrCodeAcesso() : "",
            "qrCodeSaida", r.getQrCodeSaida() != null ? r.getQrCodeSaida() : "",
            "status", r.getStatus().toString(),
            "vagaNumero", r.getVaga().getNumeroVaga(),
            "dataHoraReserva", r.getDataHoraReserva()
        ));
    }

    // Requisito 5: Check-in via QR Code (Lido pelo Vigilante)
    @PostMapping("/checkin")
    public ResponseEntity<?> realizarCheckin(@RequestBody Map<String, String> payload) {
        try {
            String qrCode = payload.get("qrCodeData");
            Reserva reserva = reservaService.realizarCheckin(qrCode);
            return ResponseEntity.ok(Map.of(
                "mensagem", "Entrada liberada!",
                "usuario", reserva.getUsuario().getNome(),
                "vaga", reserva.getVaga().getNumeroVaga()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }

    // Requisito 6: Check-out via QR Code (Lido pelo Vigilante)
    @PostMapping("/checkout")
    public ResponseEntity<?> realizarCheckout(@RequestBody Map<String, String> payload) {
        try {
            String qrCode = payload.get("qrCodeData");
            Reserva reserva = reservaService.realizarCheckout(qrCode);
            return ResponseEntity.ok(Map.of(
                "mensagem", "Saída liberada e vaga disponível!",
                "usuario", reserva.getUsuario().getNome(),
                "vaga", reserva.getVaga().getNumeroVaga()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }

    // Requisito 2: Histórico de entradas e saídas (Para o Vigilante)
    @GetMapping("/historico")
    public ResponseEntity<List<Reserva>> getHistorico() {
        return ResponseEntity.ok(reservaService.listarHistoricoCompleto());
    }

    // Dashboard de status das vagas
    @GetMapping("/vagas/status")
    public ResponseEntity<Map<String, Long>> getStatusVagas() {
        return ResponseEntity.ok(reservaService.contarStatusVagas());
    }
}