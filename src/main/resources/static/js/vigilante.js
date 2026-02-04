// CORRIGIDO: Usa './ui.js'
import { API_BASE, showNotification } from './ui.js'; 

// Variáveis globais internas para o leitor QR Code
let videoElement = null;
let canvasElement = null;
let canvasContext = null;
let stream = null;
let animationFrameId = null;
let isCameraActive = false;
let scannedQrData = null; 

// ====================================================================
// FUNÇÕES DA CÂMERA (startCamera, stopCamera, scanQrCode)
// ====================================================================

function startCamera() {
    if (isCameraActive) return;

    if (!videoElement) {
        videoElement = document.getElementById('camera-feed');
        canvasElement = document.getElementById('camera-canvas');
        canvasContext = canvasElement.getContext('2d');
    }

    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
        .then((s) => {
            stream = s;
            videoElement.srcObject = stream;
            videoElement.setAttribute("playsinline", true);
            videoElement.play();

            isCameraActive = true;
            document.getElementById('toggle-camera-btn').textContent = 'Desligar Câmera';

            videoElement.onloadedmetadata = () => {
                scanQrCode();
            };
        })
        .catch((err) => {
            console.error("Erro ao acessar a câmera:", err);
            showNotification("Não foi possível acessar a câmera. Verifique permissões.", false);
        });
}

function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
    }
    isCameraActive = false;
    document.getElementById('toggle-camera-btn').textContent = 'Ligar Câmera';
    if (videoElement) {
        videoElement.srcObject = null;
    }
}

function scanQrCode() {
    if (videoElement.readyState === videoElement.HAVE_ENOUGH_DATA && isCameraActive) {
        if (canvasElement.width !== videoElement.videoWidth || canvasElement.height !== videoElement.videoHeight) {
            canvasElement.width = videoElement.videoWidth;
            canvasElement.height = videoElement.videoHeight;
        }

        canvasContext.drawImage(videoElement, 0, 0, canvasElement.width, canvasElement.height);
        const imageData = canvasContext.getImageData(0, 0, canvasElement.width, canvasElement.height);

        const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: "dontInvert",
        });

        if (code) {
            scannedQrData = code.data;
            document.getElementById('qrDataText').textContent = scannedQrData;
            document.getElementById('scannedQrDataDisplay').classList.remove('hidden');
            document.getElementById('confirmActionButton').disabled = false;
        } else {
            scannedQrData = null;
            document.getElementById('qrDataText').textContent = 'Procurando...';
            if (isCameraActive) {
                document.getElementById('scannedQrDataDisplay').classList.remove('hidden');
            }
            document.getElementById('confirmActionButton').disabled = true;
        }
    }

    animationFrameId = requestAnimationFrame(scanQrCode);
}

export function toggleCamera() {
    if (isCameraActive) {
        stopCamera();
    } else {
        startCamera();
    }
}

// ====================================================================
// FUNÇÕES DO DASHBOARD
// ====================================================================

export async function updateStatusCard() {
    const statusDiv = document.getElementById('status-data');
    statusDiv.innerHTML = 'Carregando...';

    try {
        const response = await fetch(`${API_BASE}/reservas/vagas/status`);
        if (!response.ok) throw new Error("Erro ao carregar status.");

        const data = await response.json();
        statusDiv.innerHTML = `
            <p class="text-2xl font-bold text-green-600 mb-2">${data.LIVRE}</p>
            <p class="text-sm text-gray-500 mb-4">Vagas Livres</p>
            <p>
                <div class="space-y-1 text-sm">
                <p>Reservadas: <span class="font-semibold">${data.RESERVADA}</span></p>
                <p>Ocupadas: <span class="font-semibold">${data.OCUPADA}</span></p>
                <p>Em Manutenção: <span class="font-semibold">${data.MANUTENCAO}</span></p>
                <hr class="my-1 border-gray-200">
                <p>Total de Vagas: <span class="font-bold">${data.TOTAL}</span></p>
                </div>
            </p>
        `;
    } catch (error) {
        statusDiv.innerHTML = '<p class="text-red-500">Falha ao carregar dados.</p>';
        showNotification(error.message, false);
    }
}

export async function handleCheckin() {
    if (!scannedQrData) {
        showNotification("Nenhum QR Code válido foi lido.", false);
        return;
    }

    const btn = document.getElementById('confirmActionButton');
    btn.disabled = true;
    btn.textContent = 'Processando...';
    stopCamera();

    try {
        const response = await fetch(`${API_BASE}/reservas/checkin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ qrCodeData: scannedQrData })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Erro desconhecido no check-in.");
        }

        showNotification(`Acesso liberado! Usuário: ${data.usuario}. Vaga Ocupada: ${data.vaga}.`, true);

    } catch (error) {
        console.error("Erro no check-in:", error.message);
        showNotification(error.message, false);
    } finally {
        scannedQrData = null;
        document.getElementById('qrDataText').textContent = '';
        document.getElementById('scannedQrDataDisplay').classList.add('hidden');
        btn.textContent = 'Confirmar Acesso';
        updateStatusCard();
    }
}