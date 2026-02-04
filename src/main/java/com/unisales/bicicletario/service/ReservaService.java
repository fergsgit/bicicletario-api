package com.unisales.bicicletario.service;

import com.unisales.bicicletario.model.*;
import com.unisales.bicicletario.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class ReservaService {

    @Autowired
    private ReservaRepository reservaRepository;
    
    @Autowired
    private VagaRepository vagaRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    // --- 1. CRIAÇÃO DA RESERVA (Pelo Aluno/Prof) ---
    @Transactional
    public Reserva criarReserva(Long usuarioId) {
        Usuario usuario = usuarioRepository.findById(usuarioId) 
            .orElseThrow(() -> new NoSuchElementException("Usuário não encontrado."));

        // Verifica se já tem reserva pendente ou ocupada (Requisito de 1 vaga por pessoa)
        if (buscarReservaAtivaPorUsuario(usuarioId).isPresent()) {
            throw new IllegalStateException("Você já possui uma reserva ativa ou em uso.");
        }

        List<Vaga> vagasLivres = vagaRepository.findByStatus(StatusVaga.LIVRE);
        if (vagasLivres.isEmpty()) {
            throw new RuntimeException("Não há vagas livres no momento.");
        }

        Vaga vagaSelecionada = vagasLivres.get(0);
        
        // Gera DOIS códigos diferentes: um para entrar e um para sair
        String qrCodeAcesso = "ENTRADA-" + UUID.randomUUID().toString().substring(0, 8);
        String qrCodeSaida = "SAIDA-" + UUID.randomUUID().toString().substring(0, 8);
        
        Reserva novaReserva = new Reserva(usuario, vagaSelecionada, qrCodeAcesso, qrCodeSaida);
        
        // Marca vaga como reservada para ninguém roubar enquanto o aluno caminha até a portaria
        vagaSelecionada.setStatus(StatusVaga.RESERVADA);
        vagaRepository.save(vagaSelecionada);

        return reservaRepository.save(novaReserva);
    }

    // --- 2. CHECK-IN (Pelo Vigilante - Entrada) ---
    @Transactional
    public Reserva realizarCheckin(String qrCodeAcesso) {
        // Busca reserva PENDENTE pelo QR de entrada
        Reserva reserva = reservaRepository.findByQrCodeAcessoAndStatus(qrCodeAcesso, StatusReserva.PENDENTE)
            .orElseThrow(() -> new IllegalArgumentException("QR Code de Entrada inválido ou reserva expirada."));

        // Atualiza status da Reserva
        reserva.setStatus(StatusReserva.CONCLUIDA); // CONCLUIDA = Ocupando a vaga
        reserva.setDataHoraAcesso(LocalDateTime.now());
        
        // Atualiza status da Vaga e vincula o usuário a ela
        Vaga vaga = reserva.getVaga();
        vaga.setStatus(StatusVaga.OCUPADA);
        vaga.setUsuarioOcupante(reserva.getUsuario());
        vagaRepository.save(vaga);

        return reservaRepository.save(reserva);
    }

    // --- 3. CHECK-OUT (Pelo Vigilante - Saída) ---
    @Transactional
    public Reserva realizarCheckout(String qrCodeSaida) {
        // Busca reserva CONCLUIDA (Ocupada) pelo QR de Saída
        Reserva reserva = reservaRepository.findByQrCodeSaidaAndStatus(qrCodeSaida, StatusReserva.CONCLUIDA)
            .orElseThrow(() -> new IllegalArgumentException("QR Code de Saída inválido ou reserva não está ativa."));

        // Finaliza a reserva
        reserva.setStatus(StatusReserva.FINALIZADA);
        reserva.setDataHoraSaida(LocalDateTime.now());

        // Libera a vaga
        Vaga vaga = reserva.getVaga();
        vaga.setStatus(StatusVaga.LIVRE);
        vaga.setUsuarioOcupante(null); // Remove o dono da vaga
        vagaRepository.save(vaga);

        return reservaRepository.save(reserva);
    }

    // --- 4. EXPIRAÇÃO AUTOMÁTICA (20 min) ---
    @Scheduled(fixedRate = 60000) // Roda a cada 1 minuto
    @Transactional
    public void verificarReservasExpiradas() {
        // Pega todas as reservas que ainda não fizeram check-in
        List<Reserva> pendentes = reservaRepository.findAll().stream()
                .filter(r -> r.getStatus() == StatusReserva.PENDENTE)
                .toList();

        LocalDateTime agora = LocalDateTime.now();

        for (Reserva reserva : pendentes) {
            long minutosPassados = ChronoUnit.MINUTES.between(reserva.getDataHoraReserva(), agora);
            
            // Se passou de 20 minutos
            if (minutosPassados >= 20) {
                reserva.setStatus(StatusReserva.EXPIRADA);
                
                Vaga vaga = reserva.getVaga();
                // Só libera a vaga se ela ainda estiver marcada como RESERVADA
                // (Evita liberar vaga se o status mudou manualmente por algum erro)
                if (vaga.getStatus() == StatusVaga.RESERVADA) {
                    vaga.setStatus(StatusVaga.LIVRE);
                    vagaRepository.save(vaga);
                }
                reservaRepository.save(reserva);
                System.out.println("Reserva expirada: ID " + reserva.getId());
            }
        }
    }

    // --- MÉTODOS AUXILIARES ---

    public List<Reserva> listarHistoricoCompleto() {
        return reservaRepository.findAll();
    }

    public Optional<Reserva> buscarReservaAtivaPorUsuario(Long usuarioId) {
        // Retorna se o usuário tem reserva PENDENTE (indo pro bicicletário)
        Optional<Reserva> pendente = reservaRepository.findByUsuarioIdAndStatus(usuarioId, StatusReserva.PENDENTE);
        if (pendente.isPresent()) return pendente;
        
        // Ou se tem reserva CONCLUIDA (bicicleta estacionada lá dentro)
        return reservaRepository.findByUsuarioIdAndStatus(usuarioId, StatusReserva.CONCLUIDA);
    }

    public Map<String, Long> contarStatusVagas() {
        Map<String, Long> map = new HashMap<>();
        map.put("TOTAL", vagaRepository.count());
        map.put("LIVRE", vagaRepository.countByStatus(StatusVaga.LIVRE));
        map.put("RESERVADA", vagaRepository.countByStatus(StatusVaga.RESERVADA));
        map.put("OCUPADA", vagaRepository.countByStatus(StatusVaga.OCUPADA));
        map.put("MANUTENCAO", vagaRepository.countByStatus(StatusVaga.MANUTENCAO));
        return map;
    }
}