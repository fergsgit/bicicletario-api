// Importa utilidades e funções de renderização do ui.js
import { 
    getUserId, 
    getUserType, 
    renderNavLinks, 
    renderLoginForm, 
    renderCadastroForm, 
    renderAppView,
    renderUserArea
} from './ui.js'; 

// Importa handlers de Autenticação e Reserva do auth.js
import { 
    handleLogin, 
    handleCadastro,
    handleFazerReserva,
    checkUserStatusAndRender // NOVO: Função para verificar o status
} from './auth.js'; 

// Importa handlers do Vigilante do vigilante.js
import { 
    updateStatusCard, 
    toggleCamera, 
    handleCheckin 
} from './vigilante.js'; 


/**
 * Controla a visibilidade das diferentes telas (função de ROTEAMENTO).
 */
function renderPage() {
    const userId = getUserId();
    const userType = getUserType();
    
    // Esconde todas as views por padrão
    document.getElementById('login-view').classList.add('hidden');
    document.getElementById('cadastro-view').classList.add('hidden');
    document.getElementById('app-view').classList.add('hidden');
    
    // Renderiza os links de navegação, passando a si mesma (renderPage) para o logout
    renderNavLinks(renderPage);

    // Determina qual tela mostrar
    if (userId && userType) {
        document.getElementById('app-view').classList.remove('hidden');
        
        // Passa as funções de renderização E os handlers para o módulo de UI
        renderAppView(
            // Aluno/Professor/Funcionário (Agora usa o novo flow de check-status)
            () => checkUserStatusAndRender(handleFazerReserva), 
            // Vigilante
            () => renderVigilanteDashboard(updateStatusCard, toggleCamera, handleCheckin) 
        );
    } else if (window.location.hash === '#cadastro') {
        document.getElementById('cadastro-view').classList.remove('hidden');
        // Passa o handler e a callback de renderização
        renderCadastroForm((e) => handleCadastro(e, renderPage));
    } else {
        document.getElementById('login-view').classList.remove('hidden');
        // Passa o handler e a callback de renderização
        renderLoginForm((e) => handleLogin(e, renderPage));
    }
}


// ===================================================================
// INICIALIZAÇÃO DA APLICAÇÃO
// ===================================================================

// Inicializa a renderização da página ao carregar
window.onload = renderPage;

// Atualiza a visualização se a URL com hash mudar
window.onhashchange = renderPage;