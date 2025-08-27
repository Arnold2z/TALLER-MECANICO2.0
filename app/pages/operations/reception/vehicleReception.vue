<template>
  <UDashboardPanel class="dashboard-panel overflow-auto">
    <UDashboardNavbar title="Recepción de Vehículos - Revisión">
      <template #leading>
        <UDashboardSidebarCollapse />
      </template>
      <template #panel>
        <UButton icon="i-heroicons-wrench-screwdriver" label="Detalles del Vehículo" @click="toggleVehicleDetails" />
      </template>
    </UDashboardNavbar>

    <div class="progress-bar-container-compact">
      <div class="progress-step-compact" :class="{ 'active': currentStep >= 1 }">
        <div class="step-icon-compact">1</div>
        <div class="step-label-compact">Buscar Cliente</div>
      </div>
      <div class="progress-line" :class="{ 'active': currentStep >= 2 }"></div>
      <div class="progress-step-compact" :class="{ 'active': currentStep >= 2 }">
        <div class="step-icon-compact">2</div>
        <div class="step-label-compact">Buscar Vehículo</div>
      </div>
      <div class="progress-line" :class="{ 'active': currentStep >= 3 }"></div>
      <div class="progress-step-compact" :class="{ 'active': currentStep >= 3 }">
        <div class="step-icon-compact">3</div>
        <div class="step-label-compact">Recepción de Vehículo</div>
      </div>
      <div class="progress-line" :class="{ 'active': currentStep >= 4 }"></div>
      <div class="progress-step-compact" :class="{ 'active': currentStep >= 4 }">
        <div class="step-icon-compact">4</div>
        <div class="step-label-compact">Chequeo del Vehículo</div>
      </div>
    </div>

    <div class="p-4" v-if="receptionStore.client && receptionStore.car">
      <ClientHeader
        v-if="receptionStore.client && receptionStore.car"
        :clientName="receptionStore.clientName || ''"
        :clientPhone="receptionStore.clientPhone || ''"
        :carName="receptionStore.car.modelo"
        :carDetails="receptionStore.car.marca + ' ' + receptionStore.car.year"
      />
    </div>

    <div class="main-content">
      <div class="info-column">
        <CarCard
          v-if="receptionStore.car"
          :carName="receptionStore.car.modelo"
          :carImage="receptionStore.car.imageUrl"
          :brandLogo="receptionStore.car.marca"
          :carType="receptionStore.car.estilo"
          :carSubtitle="receptionStore.car.marca"
        />

        <div class="form-wrapper">
          <div class="space-y-2 flex flex-col items-center">
            <div>
              <label class="block mb-2 text-sm font-medium">Transmisión</label>
              <UInputMenu v-model="selectedTransmission" :items="transmissionTypes" placeholder="Selecciona el tipo de transmisión" />
            </div>
            <div>
              <label class="block mb-2 text-sm font-medium">Tracción</label>
              <UInputMenu v-model="selectedTraction" :items="tractionTypes" placeholder="Selecciona el tipo de tracción" />
            </div>
            <div>
              <label class="block mb-2 text-sm font-medium">Combustible</label>
              <UInputMenu v-model="selectedFuel" :items="fuelTypes" placeholder="Selecciona el tipo de combustible" />
            </div>
            <div>
              <label class="block mb-2 text-sm font-medium">Año</label>
              <UInputMenu v-model="selectedYear" :items="years" />
            </div>
          </div>
          <div class="space-y-4 text-center">
            <br />
            <label class="block mb-2 text-sm font-medium">Colores</label>
            <div class="flex gap-4 justify-center">
              <div>
                <UPopover>
                  <UButton label="Primario" color="neutral" variant="outline">
                    <template #leading>
                      <span :style="primaryChipStyle" class="size-3 rounded-full" />
                    </template>
                  </UButton>
                  <template #content>
                    <UColorPicker v-model="primaryColor" class="p-2" />
                  </template>
                </UPopover>
              </div>
              <div>
                <UPopover>
                  <UButton label="Secundario" color="neutral" variant="outline">
                    <template #leading>
                      <span :style="secondaryChipStyle" class="size-3 rounded-full" />
                    </template>
                  </UButton>
                  <template #content>
                    <UColorPicker v-model="secondaryColor" class="p-2" />
                  </template>
                </UPopover>
              </div>
            </div>
          </div>
        </div>
        <div class="flex gap-4 justify-center">
          <NuxtLink to="/operations/reception/carCheck">
            <UButton>Procesar</UButton>
          </NuxtLink>
          <UButton @click="toggleVehicleDetails" :disabled="!isExistingVehicle">
            Detalles
          </UButton>
        </div>
      </div>

      <div class="menu-column">
        <div v-if="showVehicleDetails && receptionStore.car" class="details-view">
          <VehicleDetailsForm :car="receptionStore.car" />
        </div>
        <div v-else-if="!isExistingVehicle">
          <HorizontalMenu @select-car="handleCarSelection" />
        </div>
        <div v-else class="no-menu-view"></div>
      </div>
    </div>
  </UDashboardPanel>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useReceptionStore } from '~/store/reception';
import CarCard from '~/components/carGallery/carCard.vue';
import HorizontalMenu from '~/components/carGallery/horizontalMenu.vue';
import VehicleDetailsForm from '~/components/carGallery/detalles.vue';
import ClientHeader from '~/components/headerInfo.vue';
// Importa el tipo ReceptionCar desde el store si lo exportas, o desde el archivo de tipos
import type { ReceptionCar } from '~/types/reception';

interface SelectedCar {
  id: number;
  brandId: number;
  carName: string;
  brandName: string;
  carImage: string;
  carSubtitle: string;
  transmision: string;
  traccion: string;
  fuel: string;
}

const receptionStore = useReceptionStore();
const router = useRouter();
const isExistingVehicle = computed(() => !!receptionStore.car);

onMounted(() => {
  if (!receptionStore.client) {
    router.push('/operations/reception/searchClient');
  }
});

const currentStep = ref(3);
watch(() => isExistingVehicle.value, (isExisting) => {
  currentStep.value = isExisting ? 3 : 2;
});

const currentYear = new Date().getFullYear();
const startYear = currentYear - 50;
const years = computed(() => Array.from({ length: currentYear - startYear + 1 }, (_, i) => (currentYear - i).toString()));

const fuelTypes = ref(['Gasolina', 'Diésel', 'Gas LP', 'Gas Natural', 'Eléctrico', 'Híbrido', 'Otro']);
const tractionTypes = ref(['Delantera (FWD)', 'Trasera (RWD)', 'Integral (AWD)', '4x4 (4WD)', 'Otro']);
const transmissionTypes = ref(['Manual', 'Automática', 'CVT (Transmisión Variable Continua)', 'Automatizada (ASG/DSG)', 'Otro']);

const selectedYear = ref(receptionStore.car?.year?.toString() || currentYear.toString());
const selectedFuel = ref(receptionStore.car?.combustible || '');
const selectedTraction = ref(receptionStore.car?.traccion || '');
const selectedTransmission = ref(receptionStore.car?.transmision || '');
const primaryColor = ref(receptionStore.car?.colorPrimario || '#fff');
const secondaryColor = ref(receptionStore.car?.colorSecundario || '#fff');

const showVehicleDetails = ref(isExistingVehicle.value);

const toggleVehicleDetails = () => {
  showVehicleDetails.value = !showVehicleDetails.value;
};

const primaryChipStyle = computed(() => ({ backgroundColor: primaryColor.value }));
const secondaryChipStyle = computed(() => ({ backgroundColor: secondaryColor.value }));

const handleCarSelection = (car: SelectedCar) => {
  const receptionCar: ReceptionCar = {
    id_cliente: receptionStore.client?.id ?? 0,
    placa: '',
    modelo: car.carName,
    marca: car.brandName,
    year: parseInt(selectedYear.value),
    estilo: car.carSubtitle,
    transmision: car.transmision,
    traccion: car.traccion,
    combustible: car.fuel,
    colorPrimario: primaryColor.value,
    colorSecundario: secondaryColor.value,
    kilometraje: 0,
    porcentajeGasolina: 0,
    porcentajeTemperatura: 0,
    porcentajeAceite: 0,
    numeroChasis: '',
    numeroMotor: '',
    tipoAceite: '',
    marcaFiltroAceite: '',
    activoFlotilla: '',
    aseguradora: {
      nombre: '',
      contacto: '',
      poliza: '',
      nombreAsegurado: '',
      numeroAviso: '',
    },
    imageUrl: car.carImage,
  };
  receptionStore.setCar(receptionCar);
  showVehicleDetails.value = true;
};

// Se agregó una verificación `if (receptionStore.car)` para evitar errores al inicio
watch([selectedYear, selectedFuel, selectedTraction, selectedTransmission, primaryColor, secondaryColor], () => {
  if (receptionStore.car) {
    receptionStore.car.year = parseInt(selectedYear.value);
    receptionStore.car.combustible = selectedFuel.value;
    receptionStore.car.traccion = selectedTraction.value;
    receptionStore.car.transmision = selectedTransmission.value;
    receptionStore.car.colorPrimario = primaryColor.value;
    receptionStore.car.colorSecundario = secondaryColor.value;
  }
});

watch(() => receptionStore.car, (newCar) => {
  if (newCar) {
    selectedYear.value = newCar.year?.toString() || '';
    selectedFuel.value = newCar.combustible || '';
    selectedTraction.value = newCar.traccion || '';
    selectedTransmission.value = newCar.transmision || '';
    primaryColor.value = newCar.colorPrimario || '#fff';
    secondaryColor.value = newCar.colorSecundario || '#fff';
  }
}, { immediate: true });
</script>

<style scoped>
/* Tu código CSS permanece sin cambios */
.progress-bar-container-compact {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 0.75rem;
  background-color: #f3f4f6;
  border-bottom: 2px solid #e5e7eb;
}

.progress-step-compact {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.5rem;
  color: #9ca3af;
  transition: color 0.3s;
  text-align: left;
}

.progress-step-compact.active {
  color: #1f2937;
  font-weight: bold;
}

.step-icon-compact {
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #d1d5db;
  color: #4b5563;
  border-radius: 9999px;
  font-weight: bold;
  transition: background-color 0.3s, color 0.3s;
}

.progress-step-compact.active .step-icon-compact {
  background-color: #2563eb;
  color: white;
}

.progress-line {
  height: 2px;
  width: 4rem;
  background-color: #d1d5db;
  transition: background-color 0.3s;
}

.progress-line.active {
  background-color: #2563eb;
}

.dashboard-panel {
  position: relative;
  overflow-x: hidden;
  min-height: 100vh;
}

.main-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  max-height: 100vh;
  overflow-y: auto;
}

.info-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  width: 100%;
  max-width: 384px;
  margin: 0 auto;
}

.form-wrapper {
  width: 100%;
  max-width: 384px;
  margin-top: 1rem;
}

.menu-column {
  position: relative;
  width: 100%;
  margin-top: 1rem;
}

.details-view {
  position: absolute;
  inset: 0;
}

.no-menu-view {
  padding: 20px;
  text-align: center;
}

@media (min-width: 1024px) {
  .dashboard-panel {
    padding-top: 2rem;
    padding-bottom: 3rem;
  }

  .main-content {
    flex-direction: row;
    align-items: flex-start;
  }

  .info-column {
    max-width: 250px;
    margin: 0;
  }

  .form-wrapper {
    max-width: none;
    margin-top: 0;
  }

  .menu-column {
    flex: 1;
    margin-top: 0;
  }
}

.progress-bar-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 1.5rem;
  background-color: #f3f4f6;
  border-bottom: 2px solid #e5e7eb;
}

.progress-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  color: #9ca3af;
  transition: color 0.3s;
  text-align: center;
}

.progress-step.active {
  color: #1f2937;
  font-weight: bold;
}

.step-icon {
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #d1d5db;
  color: #4b5563;
  border-radius: 9999px;
  font-weight: bold;
  transition: background-color 0.3s, color 0.3s;
}

.progress-step.active .step-icon {
  background-color: #2563eb;
  color: white;
}

.progress-line {
  height: 2px;
  width: 4rem;
  background-color: #d1d5db;
  transition: background-color 0.3s;
}

.progress-line.active {
  background-color: #2563eb;
}
</style>
