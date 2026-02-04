package com.unisales.bicicletario.repository;

import com.unisales.bicicletario.model.Vaga;
import com.unisales.bicicletario.model.StatusVaga;
import com.unisales.bicicletario.model.Usuario; // NOVO: Importa Usuario
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repositório para a entidade Vaga.
 */
@Repository
public interface VagaRepository extends JpaRepository<Vaga, Long> {

    /**
     * Encontra todas as vagas que possuem um determinado Status.
     */
    List<Vaga> findByStatus(StatusVaga status);

    /**
     * Conta o número de vagas com um determinado Status.
     */
    long countByStatus(StatusVaga status);
    
    /**
     * NOVO MÉTODO: Encontra a vaga ocupada por um determinado Usuário.
     */
    Vaga findByUsuarioOcupante(Usuario usuario);
}
