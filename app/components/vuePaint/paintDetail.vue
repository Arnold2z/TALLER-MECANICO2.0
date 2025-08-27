<script setup lang="ts">
import { ref } from 'vue';
import { VpEditor, useAllTools, urlToBlob, type ImageHistory, createSettings } from 'vue-paint';

// Configuración del editor con fondo
const { tools } = useAllTools({
  backgroundImage: urlToBlob('https://images.dealer.com/ddc/vehicles/2025/Toyota/Tacoma/Truck/still/front-left/Underground-1L7-61,68,74-640-en_US.jpg')
})

const history = ref<ImageHistory<typeof tools>>([])
const settings = createSettings(tools)

// Función para descargar la imagen
function downloadImage(dataUrl: string, filename = 'drawing.png') {
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = filename
  link.click()
}

// Manejar el evento save del editor
function onSave(dataUrl: string) {
  downloadImage(dataUrl, 'mi-dibujo.png')
  console.log('Imagen guardada:', dataUrl)
}
</script>

<template>
  <div class="bg-gray-100 p-6 rounded-lg space-y-6 mx-auto">
    <vp-editor v-model:history="history" v-model:settings="settings" :tools="tools" @save="onSave"></vp-editor>
  </div>
</template>
