package com.unisales.bicicletario.controller;

import com.unisales.bicicletario.model.TipoUsuario;
import com.unisales.bicicletario.model.Usuario;
import com.unisales.bicicletario.repository.UsuarioRepository;
import com.unisales.bicicletario.service.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    @Autowired
    private UsuarioService usuarioService;
    
    @Autowired
    private UsuarioRepository usuarioRepository;

    @PostMapping("/registrar")
    public ResponseEntity<?> registrarNovoUsuario(@RequestBody Usuario novoUsuario) {
        try {
            Usuario usuarioSalvo = usuarioService.registrarNovoUsuario(novoUsuario);
            usuarioSalvo.setSenha(null); 
            return ResponseEntity.status(HttpStatus.CREATED).body(usuarioSalvo);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        try {
            Usuario usuarioAutenticado = usuarioService.autenticar(request.get("email"), request.get("senha"));
            return ResponseEntity.ok(Map.of(
                "id", usuarioAutenticado.getId(),
                "nome", usuarioAutenticado.getNome(),
                "email", usuarioAutenticado.getEmail(),
                "tipoUsuario", usuarioAutenticado.getTipoUsuario().toString()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(e.getMessage());
        }
    }

    // Requisito 7: Listar usuários para o Vigilante
    @GetMapping
    public List<Usuario> listarTodos() {
        List<Usuario> usuarios = usuarioRepository.findAll();
        usuarios.forEach(u -> u.setSenha(null));
        return usuarios;
    }

    // Requisito 7: Alterar papel do usuário
    @PutMapping("/{id}/papel")
    public ResponseEntity<?> alterarPapel(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        return usuarioRepository.findById(id).map(u -> {
            try {
                u.setTipoUsuario(TipoUsuario.valueOf(payload.get("tipoUsuario")));
                usuarioRepository.save(u);
                return ResponseEntity.ok(u);
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body("Tipo de usuário inválido.");
            }
        }).orElse(ResponseEntity.notFound().build());
    }
}