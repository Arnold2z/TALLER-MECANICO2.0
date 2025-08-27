<template>
  <div class="space-y-8 p-4 min-h-screen overflow-y-auto">
    <div class="p-6 rounded-lg shadow-md">
      <h2 class="text-xl font-bold mb-4">Detalles de Vehículo</h2>
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div class="space-y-4">
          <div>
            <label for="placa" class="block mb-1 text-sm font-medium"># de Placa</label>
            <div class="flex items-center gap-4">
              <UInput id="placa" v-model="placaValue" placeholder="Placa" class="flex-grow" />
              <UCheckbox label="Sin Placa" class="cursor-pointer" />
            </div>
          </div>
          <div>
            <label for="kilometraje" class="block mb-1 text-sm font-medium">Kilometraje</label>
            <div class="flex items-center gap-2">
              <UInput id="kilometraje" v-model="kilometros" class="flex-grow" />
              <span class="text-sm font-medium" :class="{ 'font-bold': !isMiles }">Km</span>
              <USwitch v-model="isMiles" class="cursor-pointer" />
              <span class="text-sm font-medium" :class="{ 'font-bold': isMiles }">Mi</span>
            </div>
          </div>
        </div>

        <div class="col-span-1 lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4 justify-items-center mt-6 lg:mt-0">
          <div class="flex flex-col items-center space-y-2 w-full max-w-xs">
            <h3 class="text-sm font-semibold text-center">Gasolina</h3>
            <Medidor :value="fuelPercentage" />
            <USlider v-model="fuelPercentage" :min="0" :max="100" class="cursor-pointer" />
          </div>
          <div class="flex flex-col items-center space-y-2 w-full max-w-xs">
            <h3 class="text-sm font-semibold text-center">Temperatura</h3>
            <Medidor :value="temperaturePercentage" />
            <USlider v-model="temperaturePercentage" :min="0" :max="100" class="cursor-pointer" />
          </div>
          <div class="flex flex-col items-center space-y-2 w-full max-w-xs">
            <h3 class="text-sm font-semibold text-center">Aceite</h3>
            <Medidor :value="oilPercentage" />
            <USlider v-model="oilPercentage" :min="0" :max="100" class="cursor-pointer" />
          </div>
        </div>
      </div>
    </div>

    <div class="p-6 rounded-lg shadow-md">
      <h2 class="text-xl font-bold mb-4">Carroceria</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div>
          <label for="numero-chasis" class="block mb-1 text-sm font-medium">Numero de chasis</label>
          <UInput id="numero-chasis" v-model="numeroChasis" />
        </div>
        <div>
          <label for="numero-motor" class="block mb-1 text-sm font-medium">Numero de motor</label>
          <UInput id="numero-motor" v-model="numeroMotor" />
        </div>
        <div>
          <label for="tipo-aceite" class="block mb-1 text-sm font-medium">Tipo de aceite</label>
          <UInput id="tipo-aceite" v-model="tipoAceite" />
        </div>
        <div>
          <label for="marca-filtro-aceite" class="block mb-1 text-sm font-medium">Marca de filtro de aceite</label>
          <UInput id="marca-filtro-aceite" v-model="marcaFiltroAceite" />
        </div>
        <div>
          <label for="activo-flotilla" class="block mb-1 text-sm font-medium">Activo/flotilla</label>
          <UInput id="activo-flotilla" v-model="activoFlotilla" />
        </div>
      </div>
    </div>

    <div class="p-6 rounded-lg shadow-md">
      <h2 class="text-xl font-bold mb-4">Aseguradora</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div>
          <label for="aseguradora" class="block mb-1 text-sm font-medium">Aseguradora</label>
          <UInput id="aseguradora" v-model="aseguradora" />
        </div>
        <div>
          <label for="contacto-directo" class="block mb-1 text-sm font-medium">Contacto directo</label>
          <UInput id="contacto-directo" v-model="contactoDirecto" />
        </div>
        <div>
          <label for="poliza" class="block mb-1 text-sm font-medium">Poliza</label>
          <UInput id="poliza" v-model="poliza" />
        </div>
        <div>
          <label for="nombre-asegurado" class="block mb-1 text-sm font-medium">Nombre del asegurado</label>
          <UInput id="nombre-asegurado" v-model="nombreAsegurado" />
        </div>
        <div>
          <label for="numero-aviso" class="block mb-1 text-sm font-medium">Numero de aviso</label>
          <UInput id="numero-aviso" v-model="numeroAviso" />
        </div>
      </div>
      <div class="mt-6 flex flex-wrap gap-4 items-center">
        <UCheckbox v-model="pagaDeducible" label="Paga deducible" class="cursor-pointer" />
        <UCheckbox v-model="pagaDemerito" label="Paga demerito" class="cursor-pointer" />
        <UCheckbox v-model="pagaDemerito2" label="Paga demerito" class="cursor-pointer" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watchEffect, defineProps } from 'vue';
import Medidor from '~/components/carGallery/medidor.vue';
import type { ReceptionCar } from '~/types'; // O la ruta a tu archivo de tipos

// Define las props para recibir los datos del vehículo
const props = defineProps({
  car: {
    type: Object as () => ReceptionCar | null, // <-- Solución
    default: () => null
  }
});

const placaValue = ref('');
const kilometros = ref('');
const isMiles = ref(false);

const fuelPercentage = ref(0);
const temperaturePercentage = ref(0);
const oilPercentage = ref(0);

const numeroChasis = ref('');
const numeroMotor = ref('');
const tipoAceite = ref('');
const marcaFiltroAceite = ref('');
const activoFlotilla = ref('');

const aseguradora = ref('');
const contactoDirecto = ref('');
const poliza = ref('');
const nombreAsegurado = ref('');
const numeroAviso = ref('');
const pagaDeducible = ref(false);
const pagaDemerito = ref(false);
const pagaDemerito2 = ref(false);

// Rellenar los campos del formulario con los datos de las props
watchEffect(() => {
  if (props.car) {
    placaValue.value = props.car.placa || '';
    kilometros.value = props.car.kilometraje?.toString() || '';
    fuelPercentage.value = props.car.porcentajeGasolina || 0;
    temperaturePercentage.value = props.car.porcentajeTemperatura || 0;
    oilPercentage.value = props.car.porcentajeAceite || 0;
    numeroChasis.value = props.car.numeroChasis || '';
    numeroMotor.value = props.car.numeroMotor || '';
    tipoAceite.value = props.car.tipoAceite || '';
    marcaFiltroAceite.value = props.car.marcaFiltroAceite || '';
    activoFlotilla.value = props.car.activoFlotilla?.toString() || '';

    if (props.car.aseguradora) {
      aseguradora.value = props.car.aseguradora.nombre || '';
      contactoDirecto.value = props.car.aseguradora.contacto || '';
      poliza.value = props.car.aseguradora.poliza || '';
      nombreAsegurado.value = props.car.aseguradora.nombreAsegurado || '';
      numeroAviso.value = props.car.aseguradora.numeroAviso || '';
    }
  }
});
</script>

<style scoped>
/* Estilos sin cambios */
</style>
