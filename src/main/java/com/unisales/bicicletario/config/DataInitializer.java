package com.unisales.bicicletario.config;

import com.unisales.bicicletario.model.TipoUsuario;
import com.unisales.bicicletario.model.Usuario;
import com.unisales.bicicletario.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Override
    public void run(String... args) throws Exception {
        // Define o e-mail do admin
        String emailAdmin = "admin@unisales.br";

        // Verifica se já existe para não duplicar (útil quando você voltar para ddl-auto=update)
        if (usuarioRepository.findByEmail(emailAdmin) == null) {
            
            // Cria o usuário com perfil de VIGILANTE (que tem acesso ao painel de gestão)
            Usuario admin = new Usuario(
                "Administrador Sistema", // Nome
                emailAdmin,              // Email
                "admin123",              // Senha (em produção usaria hash)
                TipoUsuario.VIGILANTE    // Tipo
            );
            
            usuarioRepository.save(admin);
            
            System.out.println("==================================================");
            System.out.println("✅ USUÁRIO ADMINISTRADOR CRIADO COM SUCESSO");
            System.out.println("📧 Email: " + emailAdmin);
            System.out.println("🔑 Senha: admin123");
            System.out.println("==================================================");
        }
    }
}