<template>
  <section class="flex-1 m-10 flex flex-col gap-3">
    <BarraNavegacion />

    <div class="flex justify-between items-center">
      <h1 class="text-3xl font-bold">Verificar Receta</h1>
    </div>

    <article class="bg-white flex-1 rounded-2xl p-10 flex flex-col">
      <div class="flex flex-col gap-6 h-full">
        <!-- Instrucciones -->
        <div class="bg-blue-inputs/30 rounded-lg p-4">
          <h3 class="font-semibold text-blue-900 mb-2 flex items-center gap-2">
            <Info :size="20" />
            Instrucciones
          </h3>
          <ul class="text-sm text-gray-700 space-y-1">
            <li>• Activa la cámara para escanear el código QR de la receta</li>
            <li>• Centra el código QR dentro del marco de escaneo</li>
            <li>• Una vez detectado, serás redirigido automáticamente</li>
          </ul>
        </div>

        <!-- Área de cámara -->
        <div class="flex-1 flex gap-6">
          <!-- Preview de cámara -->
          <div class="flex-1 flex flex-col gap-4">
            <div
              class="bg-black rounded-xl overflow-hidden relative flex-1 flex items-center justify-center"
            >
              <!-- Video stream -->
              <video
                v-show="isActive"
                ref="videoRef"
                autoplay
                playsinline
                muted
                class="w-full h-full object-contain"
              />

              <!-- Overlay de escaneo -->
              <div
                v-if="isActive"
                class="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <div class="relative w-64 h-64">
                  <!-- Marco de escaneo -->
                  <div class="absolute inset-0 border-4 border-blue-500 rounded-xl"></div>
                  <!-- Esquinas -->
                  <div
                    class="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-xl"
                  ></div>
                  <div
                    class="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-xl"
                  ></div>
                  <div
                    class="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-xl"
                  ></div>
                  <div
                    class="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-xl"
                  ></div>
                  <!-- Línea de escaneo animada -->
                  <div
                    class="absolute inset-x-0 h-1 bg-blue-500 animate-scan"
                    style="animation: scan 2s ease-in-out infinite"
                  ></div>
                </div>
              </div>

              <!-- Indicador de en vivo -->
              <div
                v-if="isActive"
                class="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2"
              >
                <span class="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                EN VIVO
              </div>

              <!-- Cámara desactivada -->
              <div v-if="!isActive" class="flex flex-col items-center justify-center text-gray-400">
                <CameraOff :size="64" class="mb-3 opacity-50" />
                <p class="text-lg">Cámara desactivada</p>
                <p class="text-sm">Presiona "Activar Cámara" para iniciar el escaneo</p>
              </div>

              <!-- Loader durante procesamiento -->
              <div
                v-if="procesando"
                class="absolute inset-0 bg-black/70 flex items-center justify-center"
              >
                <div class="flex flex-col items-center gap-3">
                  <Loader2 :size="48" class="animate-spin text-blue-500" />
                  <p class="text-white">Procesando código QR...</p>
                </div>
              </div>
            </div>

            <!-- Controles -->
            <div class="flex gap-3">
              <button
                v-if="!isActive"
                @click="startCamera"
                class="flex-1 bg-blue-1 hover:bg-blue-1/90 text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2 shadow-md shadow-blue-1/30"
              >
                <Camera :size="20" />
                Activar Cámara
              </button>
              <template v-else>
                <button
                  @click="stopCamera"
                  class="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  <CameraOff :size="20" />
                  Detener Cámara
                </button>
                <button
                  @click="switchCamera"
                  class="bg-blue-1 hover:bg-blue-1/90 text-white font-semibold py-3 px-4 rounded-lg transition-all flex items-center justify-center shadow-md"
                  title="Cambiar cámara"
                >
                  <RotateCw :size="20" />
                </button>
              </template>
            </div>
          </div>

          <!-- Panel lateral de información -->
          <div class="w-80 flex flex-col gap-4">
            <!-- Estado del escaneo -->
            <div class="bg-blue-inputs/30 rounded-lg p-4">
              <h3 class="font-semibold mb-2 flex items-center gap-2">
                <ScanLine :size="20" />
                Estado del Escaneo
              </h3>
              <div class="flex items-center gap-2 text-sm">
                <div
                  :class="[
                    'w-3 h-3 rounded-full',
                    isActive ? 'bg-green-500 animate-pulse' : 'bg-gray-400',
                  ]"
                ></div>
                <span>{{ isActive ? 'Escaneando...' : 'Esperando activación' }}</span>
              </div>
            </div>

            <!-- Últimos escaneos (placeholder) -->
            <div class="bg-gray-50 rounded-lg p-4 flex-1">
              <h3 class="font-semibold mb-2 flex items-center gap-2">
                <FileText :size="20" />
                Última Detección
              </h3>
              <div v-if="ultimoQrDetectado" class="text-sm text-gray-600 break-all">
                <p class="font-mono bg-white p-2 rounded">{{ ultimoQrDetectado }}</p>
              </div>
              <div v-else class="text-sm text-gray-400 italic">Ningún código detectado aún</div>
            </div>

            <!-- Errores -->
            <div
              v-if="error"
              class="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm"
            >
              <div class="flex items-start gap-2">
                <AlertCircle :size="18" class="mt-0.5 shrink-0" />
                <span>{{ error }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>

    <!-- Canvas oculto para procesamiento -->
    <canvas ref="canvasRef" class="hidden"></canvas>
  </section>
</template>

<script lang="ts" setup>
import { ref, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  Camera,
  CameraOff,
  RotateCw,
  ScanLine,
  FileText,
  Info,
  AlertCircle,
  Loader2,
} from 'lucide-vue-next';
import BarraNavegacion from '../ui/BarraNavegacion.vue';
import jsQR from 'jsqr';

const router = useRouter();

const isActive = ref(false);
const facingMode = ref<'user' | 'environment'>('environment');
const error = ref('');
const procesando = ref(false);
const ultimoQrDetectado = ref('');

const videoRef = ref<HTMLVideoElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);
const streamRef = ref<MediaStream | null>(null);
const scanIntervalRef = ref<number | null>(null);

const startCamera = async () => {
  try {
    error.value = '';

    // Detener stream anterior si existe
    if (streamRef.value) {
      streamRef.value.getTracks().forEach((track) => track.stop());
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: facingMode.value,
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
      audio: false,
    });

    streamRef.value = stream;

    if (videoRef.value) {
      videoRef.value.srcObject = stream;
    }

    isActive.value = true;

    // Iniciar el escaneo continuo
    startScanning();
  } catch (err) {
    console.error('Error al acceder a la cámara:', err);
    error.value = 'No se pudo acceder a la cámara. Verifica los permisos.';
  }
};

const stopCamera = () => {
  if (streamRef.value) {
    streamRef.value.getTracks().forEach((track) => track.stop());
    streamRef.value = null;
  }

  if (videoRef.value) {
    videoRef.value.srcObject = null;
  }

  if (scanIntervalRef.value) {
    clearInterval(scanIntervalRef.value);
    scanIntervalRef.value = null;
  }

  isActive.value = false;
};

const switchCamera = () => {
  const newMode = facingMode.value === 'user' ? 'environment' : 'user';
  facingMode.value = newMode;

  if (isActive.value) {
    stopCamera();
    setTimeout(() => startCamera(), 100);
  }
};

const startScanning = () => {
  if (scanIntervalRef.value) {
    clearInterval(scanIntervalRef.value);
  }

  scanIntervalRef.value = window.setInterval(() => {
    scanQRCode();
  }, 500); // Escanear cada 500ms
};

const scanQRCode = () => {
  if (!videoRef.value || !canvasRef.value || procesando.value) return;

  const video = videoRef.value;
  const canvas = canvasRef.value;

  // Verificar que el video esté listo
  if (video.readyState !== video.HAVE_ENOUGH_DATA) return;

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const code = jsQR(imageData.data, imageData.width, imageData.height);

  if (code && code.data) {
    procesarQR(code.data);
  }
};

const procesarQR = async (data: string) => {
  procesando.value = true;
  ultimoQrDetectado.value = data;

  try {
    // Extraer el folio de la URL del QR
    // Asumiendo que el QR contiene una URL como: http://localhost:5173/inicio/crearReceta?id=FOLIO
    const url = new URL(data);
    const folio = url.searchParams.get('id');

    if (folio) {
      // Detener la cámara
      stopCamera();

      // Navegar a CrearReceta con el folio y modo verificación
      await router.push({
        name: 'Verificar y Surtir Receta',
        query: { id: folio, modo: 'verificar' },
      });
    } else {
      error.value = 'El código QR no contiene un folio válido';
      procesando.value = false;
    }
  } catch (err) {
    console.error('Error al procesar QR:', err);
    error.value = 'Código QR inválido';
    procesando.value = false;
  }
};

onUnmounted(() => {
  stopCamera();
});
</script>

<style scoped>
@keyframes scan {
  0%,
  100% {
    top: 0;
  }
  50% {
    top: 100%;
  }
}

.animate-scan {
  animation: scan 2s ease-in-out infinite;
}
</style>
