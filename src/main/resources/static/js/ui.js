// Variáveis de estado global (simulação de sessão)
let userId = null;
let userType = null;
let userName = null;

// URL base da sua API Spring Boot
export const API_BASE = '/api';

// ====================================================================
// FUNÇÕES DE UTILIDADE E ESTADO
// ====================================================================

export function setSession(id, type, name) {
    userId = id;
    userType = type;
    userName = name;
}

export function getUserId() {
    return userId;
}

export function getUserType() {
    return userType;
}

/**
 * Exibe uma notificação pop-up.
 */
export function showNotification(message, isSuccess) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.classList.remove('hidden', 'opacity-0', 'bg-red-500', 'bg-green-500');
    notification.classList.add(isSuccess ? 'bg-green-500' : 'bg-red-500', 'opacity-100');

    setTimeout(() => {
        notification.classList.remove('opacity-100');
        notification.classList.add('opacity-0');
        setTimeout(() => notification.classList.add('hidden'), 300);
    }, 5000);
}

export function logout(renderPageCallback) {
    setSession(null, null, null);
    window.location.hash = '';
    showNotification("Sessão encerrada com sucesso.", true);
    renderPageCallback();
}

export function renderNavLinks(renderPageCallback) {
    const nav = document.getElementById('nav-links');
    nav.innerHTML = ''; 

    if (userId) {
        nav.innerHTML = `
            <span class="text-gray-600 mr-4">Olá, ${userName}! (${userType})</span>
            <a href="#" id="logout-btn" class="text-red-500 hover:text-red-700 font-medium">Sair</a>
        `;
        document.getElementById('logout-btn').onclick = () => logout(renderPageCallback); 
    } else {
        nav.innerHTML = `
            <a href="#login" class="text-indigo-600 hover:text-indigo-800 font-medium mr-4" onclick="window.location.hash=''; renderPage();">Login</a>
            <a href="#cadastro" class="text-gray-600 hover:text-gray-800 font-medium" onclick="window.location.hash='cadastro'; renderPage();">Cadastro</a>
        `;
    }
}

// ====================================================================
// FUNÇÕES DE RENDERIZAÇÃO
// ====================================================================

export function renderLoginForm(handleLogin) {
    const view = document.getElementById('login-view');
    view.innerHTML = `
        <h2 class="text-2xl font-bold text-gray-800 mb-6 text-center">Login</h2>
        <form id="login-form">
            <div class="mb-4">
                <label for="login-email" class="block text-gray-700 text-sm font-bold mb-2">E-mail</label>
                <input type="email" id="login-email" required class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <div class="mb-6">
                <label for="login-senha" class="block text-gray-700 text-sm font-bold mb-2">Senha</label>
                <input type="password" id="login-senha" required class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <div class="flex items-center justify-between">
                <button type="submit" class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition duration-150">
                    Entrar
                </button>
                <a href="#cadastro" class="inline-block align-baseline font-bold text-sm text-indigo-600 hover:text-indigo-800" onclick="window.location.hash='cadastro'; renderPage();">
                    Não tem conta? Cadastre-se
                </a>
            </div>
        </form>
    `;
    document.getElementById('login-form').onsubmit = handleLogin;
}

export function renderCadastroForm(handleCadastro) {
    const view = document.getElementById('cadastro-view');
    view.innerHTML = `
        <h2 class="text-2xl font-bold text-gray-800 mb-6 text-center">Cadastro de Aluno</h2>
        <form id="cadastro-form">
            <div class="mb-4">
                <label for="cadastro-nome" class="block text-gray-700 text-sm font-bold mb-2">Nome Completo</label>
                <input type="text" id="cadastro-nome" required class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <div class="mb-4">
                <label for="cadastro-email" class="block text-gray-700 text-sm font-bold mb-2">E-mail</label>
                <input type="email" id="cadastro-email" required class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <div class="mb-6">
                <label for="cadastro-senha" class="block text-gray-700 text-sm font-bold mb-2">Senha</label>
                <input type="password" id="cadastro-senha" required class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <div class="flex items-center justify-between">
                <button type="submit" class="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition duration-150">
                    Cadastrar
                </button>
                <a href="#login" class="inline-block align-baseline font-bold text-sm text-indigo-600 hover:text-indigo-800" onclick="window.location.hash=''; renderPage();">
                    Já tenho conta
                </a>
            </div>
        </form>
    `;
    document.getElementById('cadastro-form').onsubmit = handleCadastro;
}

export function renderAppView(renderUserAreaCallback, renderVigilanteDashboardCallback) {
    const view = document.getElementById('app-view');
    view.innerHTML = `
        <h2 class="text-3xl font-extrabold text-gray-900 mb-6">Área Restrita</h2>
        <div id="content-area"></div>
    `;

    if (userType === 'VIGILANTE') {
        renderVigilanteDashboardCallback();
    } else if (userType === 'ALUNO' || userType === 'PROFESSOR' || userType === 'FUNCIONARIO') {
        renderUserAreaCallback();
    }
}

export async function renderUserArea(handleFazerReserva) {
    const content = document.getElementById('content-area');
    content.innerHTML = `
        <h3 class="text-xl font-semibold mb-4 text-indigo-700">Minha Reserva</h3>
        <div id="reserva-status" class="bg-white p-6 rounded-lg shadow-md">
            <p>Carregando status da reserva...</p>
        </div>
    `;

    try {
        const statusResponse = await fetch(`${API_BASE}/reservas/vagas/status`);
        const statusData = await statusResponse.json();

        document.getElementById('reserva-status').innerHTML = `
            <p class="text-lg font-medium mb-4">Vagas Livres: <span class="text-green-600 font-bold">${statusData.LIVRE}</span> / Total: ${statusData.TOTAL}</p>
            <p class="text-gray-500 mb-6">Status da sua vaga será exibido aqui.</p>
            <button id="btn-reservar" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-150 disabled:bg-gray-400">
                Fazer Reserva
            </button>
            <div id="qr-code-area" class="mt-8 hidden flex flex-col items-center">
                <p class="mb-2 text-green-700 font-semibold">Reserva Confirmada! Use este QR Code na catraca.</p>
                <canvas id="qrcode-canvas" class="p-4 bg-white border border-gray-300 rounded-lg shadow-inner"></canvas>
                <p id="qr-code-data-text" class="mt-2 text-sm text-gray-600"></p>
            </div>
        `;

        document.getElementById('btn-reservar').onclick = handleFazerReserva;

    } catch (error) {
        showNotification("Não foi possível carregar o status do bicicletário.", false);
    }
}

export async function renderVigilanteDashboard(updateStatusCard, toggleCamera, handleCheckin) {
    const content = document.getElementById('content-area');
    content.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div id="status-card" class="lg:col-span-1 bg-white p-6 rounded-lg shadow-md">
                <h3 class="text-xl font-semibold mb-4 text-indigo-700">Status do Bicicletário</h3>
                <div id="status-data">Carregando...</div>
                <button id="btn-atualizar-status" class="mt-4 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded w-full transition duration-150">
                    Atualizar
                </button>
            </div>

            <div id="qr-reader-card" class="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                <h3 class="text-xl font-semibold mb-4 text-green-700">Leitor de QR Code (Check-in)</h3>
                <div id="camera-container" class="relative bg-gray-200 p-2 rounded-lg">
                    <video id="camera-feed" class="w-full" autoplay muted></video>
                    <canvas id="camera-canvas" class="hidden"></canvas>
                </div>
                <button id="toggle-camera-btn" class="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded transition duration-150 w-full">
                    Ligar Câmera
                </button>

                <div id="scannedQrDataDisplay" class="mt-4 p-3 border-l-4 border-green-500 bg-green-50 rounded hidden">
                    <p class="font-medium text-green-700">QR Code Lido:</p>
                    <p id="qrDataText" class="text-sm text-green-800 break-all"></p>
                </div>

                <button id="confirmActionButton" class="mt-4 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition duration-150 w-full disabled:bg-gray-400" disabled>
                    Confirmar Acesso
                </button>
            </div>
        </div>
    `;

    document.getElementById('toggle-camera-btn').onclick = toggleCamera;
    document.getElementById('confirmActionButton').onclick = handleCheckin;
    document.getElementById('btn-atualizar-status').onclick = updateStatusCard;

    updateStatusCard();
}