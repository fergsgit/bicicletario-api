package com.unisales.bicicletario.controller;

import com.unisales.bicicletario.model.StatusVaga;
import com.unisales.bicicletario.model.Vaga;
import com.unisales.bicicletario.repository.VagaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

// Requisito 3: Vigilante controlar a tabela vagas
@RestController
@RequestMapping("/api/vagas")
public class VagaController {

    @Autowired
    private VagaRepository vagaRepository;

    @GetMapping
    public List<Vaga> listarTodas() {
        return vagaRepository.findAll();
    }

    @PostMapping
    public Vaga criarVaga(@RequestBody Map<String, String> payload) {
        String numero = payload.get("numeroVaga");
        return vagaRepository.save(new Vaga(numero, StatusVaga.LIVRE));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizarVaga(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        return vagaRepository.findById(id).map(vaga -> {
            if (payload.containsKey("status")) {
                vaga.setStatus(StatusVaga.valueOf(payload.get("status")));
            }
            if (payload.containsKey("numeroVaga")) {
                vaga.setNumeroVaga(payload.get("numeroVaga"));
            }
            // Se colocar em manutenção ou livre, limpa ocupante
            if (vaga.getStatus() == StatusVaga.LIVRE || vaga.getStatus() == StatusVaga.MANUTENCAO) {
                vaga.setUsuarioOcupante(null);
            }
            vagaRepository.save(vaga);
            return ResponseEntity.ok(vaga);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletarVaga(@PathVariable Long id) {
        if (!vagaRepository.existsById(id)) return ResponseEntity.notFound().build();
        vagaRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}