package com.unisales.bicicletario.model;

/**
 * Enumeração que define o estado do ciclo de vida da Reserva.
 */
public enum StatusReserva {
    /** Reserva criada, aguardando check-in. */
    PENDENTE, 
    
    /** Reserva utilizada (check-in feito). */
    CONCLUIDA, 
    
    /** Vaga liberada (check-out feito). */
    FINALIZADA, // <-- NOVO STATUS
    
    /** Reserva cancelada pelo usuário. */
    CANCELADA, 
    
    /** Reserva não utilizada e o prazo expirou. */
    EXPIRADA
}