// CORRIGIDO: Usa './ui.js'
import { API_BASE, setSession, getUserId, showNotification, getUserName, renderUserArea } from './ui.js'; 

/**
 * Lida com o envio do formulário de login.
 */
export async function handleLogin(event, renderPageCallback) {
    event.preventDefault();
    const email = document.getElementById('login-email').value;
    const senha = document.getElementById('login-senha').value;

    try {
        const response = await fetch(`${API_BASE}/usuarios/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, senha })
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(error || "Erro desconhecido ao fazer login.");
        }

        const data = await response.json();
        setSession(data.id, data.tipoUsuario, data.nome);
        showNotification(`Bem-vindo, ${data.nome}!`, true);
        renderPageCallback(); 
    } catch (error) {
        console.error("Erro de login:", error.message);
        showNotification(error.message, false);
    }
}

/**
 * Lida com o envio do formulário de cadastro.
 */
export async function handleCadastro(event, renderPageCallback) {
    event.preventDefault();
    const nome = document.getElementById('cadastro-nome').value;
    const email = document.getElementById('cadastro-email').value;
    const senha = document.getElementById('cadastro-senha').value;
    
    const newUser = { nome, email, senha, tipoUsuario: 'ALUNO', ativo: true };

    try {
        const response = await fetch(`${API_BASE}/usuarios/registrar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newUser)
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(error || "Erro desconhecido ao cadastrar.");
        }

        const data = await response.json();
        showNotification(`Cadastro realizado com sucesso! Bem-vindo(a), ${data.nome}.`, true);
        window.location.hash = '#login'; // Redireciona para o login
        renderPageCallback();
    } catch (error) {
        console.error("Erro no cadastro:", error.message);
        showNotification(error.message, false);
    }
}

/**
 * NOVO: Verifica o status de ocupação do usuário após o login/atualização.
 * Esta função chama o renderUserArea do ui.js com o status correto.
 */
export async function checkUserStatusAndRender(renderFazerReservaCallback) {
    const userId = getUserId();
    if (!userId) return; // Não faz nada se não estiver logado

    try {
        // 1. Tenta buscar se o usuário tem uma vaga CONCLUIDA (ocupada)
        let response = await fetch(`${API_BASE}/reservas/${userId}/ocupacao`);
        
        if (response.ok) {
            // USUÁRIO OCUPANDO UMA VAGA
            const data = await response.json();
            // Renderiza a área com o QR Code de Saída e o botão de Check-out
            renderUserArea(
                'CONCLUIDA', 
                renderFazerReservaCallback, 
                handleCheckout, // Passa o novo handler de Check-out
                data.qrCodeSaida, 
                data.vagaNumero
            );
            return;
        }

        // 2. Tenta buscar se o usuário tem uma reserva PENDENTE
        response = await fetch(`${API_BASE}/reservas/${userId}/pendente`); 
        // OBS: Você precisará de um novo endpoint para buscar a reserva PENDENTE se o backend
        // só retornar pelo ID do usuário e status. Aqui, vamos simular que a reserva
        // PENDENTE é o estado padrão após a reserva inicial.
        
        // Se a chamada acima falhar ou retornar 404, assumimos que não há reserva/ocupação.
        // Já que não temos o endpoint específico para PENDENTE, vamos reusar o flow de reserva.
        
        // Se houver dados de reserva armazenados localmente (qrCodeData), assume PENDENTE.
        // Como não há armazenamento local, vamos apenas permitir a reserva se não houver ocupação.

        // Por enquanto, vamos simplificar: se não há vaga ocupada, assume-se que pode reservar.
        // O `handleFazerReserva` vai validar se já tem PENDENTE.
        renderUserArea('LIVRE', renderFazerReservaCallback, handleCheckout);

    } catch (error) {
        console.error("Erro ao verificar status do usuário:", error.message);
        showNotification("Erro ao carregar seu status de reserva. Tente novamente.", false);
        // Em caso de erro, permite tentar reservar
        renderUserArea('LIVRE', renderFazerReservaCallback, handleCheckout);
    }
}

/**
 * Lida com a criação da reserva pelo usuário.
 */
export async function handleFazerReserva() {
    const btn = document.getElementById('btn-reservar');
    btn.disabled = true;
    btn.textContent = 'Reservando...';
    
    const userId = getUserId(); 

    try {
        const response = await fetch(`${API_BASE}/reservas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuarioId: userId })
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(error || "Erro ao tentar reservar.");
        }

        const data = await response.json();
        
        // Chamar renderUserArea para exibir o QR Code de ACESSO (PENDENTE)
        renderUserArea(
            'PENDENTE', 
            handleFazerReserva, 
            handleCheckout, 
            data.qrCodeData // QR Code de Acesso
        );

        // Gere o QR Code de Acesso (agora o canvas está no renderUserArea)
        new QRious({
            element: document.getElementById('qrcode-canvas'),
            value: data.qrCodeData, 
            size: 200,
            level: 'H'
        });

        document.getElementById('qr-code-data-text').textContent = data.qrCodeData;
        showNotification(`Vaga reservada com sucesso! Código de acesso gerado.`, true);

    } catch (error) {
        console.error("Erro na reserva:", error.message);
        showNotification(error.message, false);
        btn.textContent = 'Fazer Reserva Agora';
        btn.disabled = false;
    }
}

/**
 * NOVO: Lida com o Check-out via QR Code de Saída.
 */
export async function handleCheckout(qrCodeSaida) {
    const btn = document.getElementById('btn-checkout');
    btn.disabled = true;
    btn.textContent = 'Liberando Vaga...';

    try {
        const response = await fetch(`${API_BASE}/reservas/checkout`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ qrCodeSaida: qrCodeSaida })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Erro desconhecido no Check-out.");
        }

        showNotification(data.mensagem, true);
        
        // Após o Check-out, atualiza a página (volta para a tela "Fazer Reserva Agora")
        window.location.reload(); 

    } catch (error) {
        console.error("Erro no Check-out:", error.message);
        showNotification(error.message, false);
        btn.textContent = 'Fazer Check-out (Liberar Vaga)';
        btn.disabled = false;
    }
}