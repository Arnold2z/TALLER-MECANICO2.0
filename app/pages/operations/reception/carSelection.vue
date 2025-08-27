<template>
  <div>
    <div class="page-container">
      <header class="controls-section">
        <div class="header-content">
          <h1 class="section-title">Vehículos de {{ clientName }}</h1>
          <div class="flex gap-4">
            <NuxtLink :to="`/operations/reception/vehicleReception`">
              <button class="add-button">Agregar Vehículo</button>
            </NuxtLink>
            <button
              @click="goBackToClients"
              class="hide-button"
            >
              Regresar a Clientes
            </button>
          </div>
        </div>

        <div class="search-bar-container">
          <input
            v-model="searchTerm"
            placeholder="Buscar por cualquier campo..."
            type="text"
            class="search-input"
          />
        </div>

        <div class="filter-chooser-container">
          <label for="filter-chooser">Agregar filtro:</label>
          <select
            id="filter-chooser"
            v-model="selectedFilter"
            @change="addFilter"
            class="filter-chooser-select"
          >
            <option value="">Seleccionar un campo...</option>
            <option
              v-for="field in availableFilterFields"
              :key="field.key"
              :value="field.key"
            >
              {{ field.label }}
            </option>
          </select>
        </div>

        <div class="filters-container">
          <div v-for="field in activeFilterFields" :key="field.key" class="filter-item">
            <div class="filter-header">
              <button @click="removeFilter(field.key)" class="remove-filter-btn">×</button>
              <label>{{ field.label }}</label>
            </div>
            <select v-model="filterValues[field.key]" class="filter-select">
              <option value="">Todos</option>
              <option
                v-for="option in getUniqueOptions(field.key)"
                :key="option"
                :value="option"
              >
                {{ formatOption(field.key, option) }}
              </option>
            </select>
          </div>
        </div>
      </header>

      <div v-if="filteredCars.length > 0" class="cards-section">
        <div v-for="car in paginatedCars" :key="car.placa" class="car-card">
          <img :src="car.imageUrl" class="car-image" />
          <div class="car-info">
            <div><strong>Placa:</strong> {{ car.placa }}</div>
            <div><strong>Marca:</strong> {{ car.marca }}</div>
            <div><strong>Modelo:</strong> {{ car.modelo }}</div>
            <div><strong>Año:</strong> {{ car.year }}</div>
            <div><strong>No de Chasis:</strong> {{ car.numeroChasis }}</div>
            <div><strong>Color:</strong> {{ car.colorPrimario }}</div>
          </div>
          <div class="card-actions">
            <button class="reception-button-new" @click="goToReception(car)">Llevar a Recepción</button>
          </div>
        </div>
      </div>

      <div v-else class="no-results">
        <p>No se encontraron coches para este cliente.</p>
      </div>

      <div v-if="filteredCars.length > pageSize" class="pagination">
        <button @click="prevPage" :disabled="currentPage === 1">Anterior</button>
        <span>Página {{ currentPage }} de {{ totalPages }}</span>
        <button @click="nextPage" :disabled="currentPage === totalPages">Siguiente</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useRouter } from 'vue-router'; // ¡Nuevo!
import { useReceptionStore } from '~/store/reception'; // ¡Nuevo!

// Ya no necesitamos props ni emit
// const props = defineProps({
//   clientId: { type: [String, Number], required: true },
//   clientName: { type: String, required: true }
// });
// const emit = defineEmits(['hide-vehicles']);

const router = useRouter(); // ¡Nuevo!
const receptionStore = useReceptionStore(); // ¡Nuevo!

const currentStep = ref(2);

// Reemplaza watch de la ruta con una lógica de navegación más simple si es necesario
// watch(() => route.path, (newPath) => {
//   if (newPath.includes('/operations/reception/vehicleReception')) {
//     currentStep.value = 3;
//   } else {
//     currentStep.value = 2;
//   }
// });

// Usamos datos del store en lugar de props
const clientName = computed(() => {
  const client = receptionStore.client;
  return client ? (client.nombre || client.empresaNombre) : 'Cargando...';
});
const clientId = computed(() => receptionStore.client?.id);


const allCars = ref([
  {
    id_cliente: 1,
    placa: 'XYZ-123',
    modelo: 'Corolla',
    marca: 'Toyota',
    year: 2021,
    estilo: 'Turismo',
    transmision: 'Automática',
    traccion: 'Delantera (FWD)',
    combustible: 'Gasolina',
    colorPrimario: 'Rojo',
    colorSecundario: 'Negro',
    kilometraje: 55000,
    porcentajeGasolina: 75,
    porcentajeTemperatura: 50,
    porcentajeAceite: 90,
    numeroChasis: '1HFUD13E2L0000000',
    numeroMotor: '2TR-FE-12345',
    tipoAceite: 'Sintético 5W-30',
    marcaFiltroAceite: 'Mann-Filter',
    activoFlotilla: 'activo',
    aseguradora: {
      nombre: 'Seguros La Fe',
      contacto: 'Ana García',
      poliza: '123456789',
      nombreAsegurado: 'Arthur Miller',
      numeroAviso: 'A123-456'
    },
    imageUrl:
      'https://images.dealer.com/ddc/vehicles/2025/Toyota/Tacoma/Truck/still/front-left/Underground-1L7-61,68,74-640-en_US.jpg',
  },
  {
    id_cliente: 2,
    placa: 'TEC-001',
    modelo: 'Fusion',
    marca: 'Ford',
    year: 2020,
    estilo: 'Sedán',
    transmision: 'Automática',
    traccion: 'Delantera (FWD)',
    combustible: 'Gasolina',
    colorPrimario: 'Azul',
    colorSecundario: 'Gris',
    kilometraje: 85000,
    porcentajeGasolina: 60,
    porcentajeTemperatura: 65,
    porcentajeAceite: 80,
    numeroChasis: 'ABC123DEF4567890',
    numeroMotor: 'G-12345',
    tipoAceite: 'Semi-Sintético 10W-30',
    marcaFiltroAceite: 'K&N',
    activoFlotilla: 'flotilla',
    aseguradora: {
      nombre: 'Seguros Corporativos',
      contacto: 'Luis Morales',
      poliza: '987654321',
      nombreAsegurado: 'Tecnología Avanzada S.A.',
      numeroAviso: 'B123-789'
    },
    imageUrl: 'https://images.dealer.com/ddc/vehicles/2025/Toyota/Tacoma/Truck/still/front-left/Underground-1L7-61,68,74-640-en_US.jpg',
  },
  {
    id_cliente: 2,
    placa: 'TEC-002',
    modelo: 'Hilux',
    marca: 'Toyota',
    year: 2022,
    estilo: 'Pickup',
    transmision: 'Manual',
    traccion: '4x4 (4WD)',
    combustible: 'Diésel',
    colorPrimario: 'Blanco',
    colorSecundario: 'Negro',
    kilometraje: 30000,
    porcentajeGasolina: 90,
    porcentajeTemperatura: 40,
    porcentajeAceite: 95,
    numeroChasis: 'ZYX987WVU6543210',
    numeroMotor: 'D-67890',
    tipoAceite: 'Sintético 5W-40',
    marcaFiltroAceite: 'Wix',
    activoFlotilla: 'flotilla',
    aseguradora: {
      nombre: 'Seguros Corporativos',
      contacto: 'Luis Morales',
      poliza: '987654321',
      nombreAsegurado: 'Tecnología Avanzada S.A.',
      numeroAviso: 'B123-789'
    },
    imageUrl: 'https://images.dealer.com/ddc/vehicles/2025/Toyota/Tacoma/Truck/still/front-left/Underground-1L7-61,68,74-640-en_US.jpg',
  },
  {
    id_cliente: 2,
    placa: 'TEC-003',
    modelo: 'Civic',
    marca: 'Honda',
    year: 2023,
    estilo: 'Sedán',
    transmision: 'CVT (Transmisión Variable Continua)',
    traccion: 'Delantera (FWD)',
    combustible: 'Gasolina',
    colorPrimario: 'Gris',
    colorSecundario: '',
    kilometraje: 15000,
    porcentajeGasolina: 85,
    porcentajeTemperatura: 55,
    porcentajeAceite: 98,
    numeroChasis: 'H-12345-I-67890-J-12345',
    numeroMotor: 'L15B7-54321',
    tipoAceite: 'Sintético 0W-20',
    marcaFiltroAceite: 'Honda Genuine Parts',
    activoFlotilla: 'flotilla',
    aseguradora: {
      nombre: 'Seguros Corporativos',
      contacto: 'Luis Morales',
      poliza: '987654321',
      nombreAsegurado: 'Tecnología Avanzada S.A.',
      numeroAviso: 'B123-789'
    },
    imageUrl: 'https://images.dealer.com/ddc/vehicles/2025/Toyota/Tacoma/Truck/still/front-left/Underground-1L7-61,68,74-640-en_US.jpg',
  },
]);


const searchTerm = ref('');
const activeFilterKeys = ref(['marca', 'year']);
const filterValues = ref({ marca: '', year: '' });
const selectedFilter = ref('');

const allFilterFields = [
  { key: 'placa', label: 'Placa' },
  { key: 'marca', label: 'Marca' },
  { key: 'modelo', label: 'Modelo' },
  { key: 'year', label: 'Año' },
  { key: 'estilo', label: 'Estilo' },
  { key: 'transmision', label: 'Transmisión' },
  { key: 'traccion', label: 'Tracción' },
  { key: 'combustible', label: 'Combustible' },
  { key: 'colorPrimario', label: 'Color Primario' },
  { key: 'colorSecundario', label: 'Color Secundario' },
  { key: 'kilometraje', label: 'Kilometraje' },
  { key: 'porcentajeGasolina', label: '% Gasolina' },
  { key: 'porcentajeTemperatura', label: '% Temperatura' },
  { key: 'porcentajeAceite', label: '% Aceite' },
  { key: 'numeroChasis', label: 'Nro. Chasis' },
  { key: 'numeroMotor', label: 'Nro. Motor' },
  { key: 'tipoAceite', label: 'Tipo Aceite' },
  { key: 'marcaFiltroAceite', label: 'Filtro Aceite' },
  { key: 'activoFlotilla', label: 'Activo Flotilla' },
  { key: 'aseguradora.nombre', label: 'Aseguradora' },
  { key: 'aseguradora.contacto', label: 'Contacto Aseguradora' },
  { key: 'aseguradora.poliza', label: 'Póliza Aseguradora' },
  { key: 'aseguradora.nombreAsegurado', label: 'Nombre Asegurado' },
  { key: 'aseguradora.numeroAviso', label: 'Nro. Aviso Aseguradora' },
];

const availableFilterFields = computed(() => {
  return allFilterFields.filter((field) => !activeFilterKeys.value.includes(field.key));
});

const activeFilterFields = computed(() => {
  return allFilterFields.filter((field) => activeFilterKeys.value.includes(field.key));
});

function addFilter() {
  if (selectedFilter.value && !activeFilterKeys.value.includes(selectedFilter.value)) {
    activeFilterKeys.value.push(selectedFilter.value);
    filterValues.value[selectedFilter.value] = '';
    selectedFilter.value = '';
  }
}

function removeFilter(key) {
  const index = activeFilterKeys.value.indexOf(key);
  if (index > -1) {
    activeFilterKeys.value.splice(index, 1);
    delete filterValues.value[key];
  }
}

// Ahora filtraremos por el id del cliente del store
const clientCars = computed(() => {
  const currentClientId = receptionStore.client?.id;
  if (!currentClientId) return [];
  return allCars.value.filter((car) => car.id_cliente === currentClientId);
});

function getUniqueOptions(fieldKey) {
  const [parentKey, nestedKey] = fieldKey.split('.');
  if (nestedKey) {
    const options = [...new Set(clientCars.value.map((car) => car[parentKey]?.[nestedKey]))].sort();
    return options.filter(Boolean);
  }
  const options = [...new Set(clientCars.value.map((car) => car[fieldKey]))].sort();
  return options;
}

function formatOption(fieldKey, option) {
  if (fieldKey === 'activoFlotilla' && typeof option === 'boolean') {
    return option ? 'Sí' : 'No';
  }
  return option;
}

const filteredCars = computed(() => {
  return clientCars.value.filter((car) => {
    const matchesFilters = activeFilterKeys.value.every((key) => {
      const val = filterValues.value[key];
      if (!val) return true;
      const [parentKey, nestedKey] = key.split('.');
      let carValue = car[parentKey];
      if (nestedKey) {
        carValue = carValue?.[nestedKey];
      }
      if (key === 'activoFlotilla') {
        return (val === 'Sí' && car.activoFlotilla) || (val === 'No' && !car.activoFlotilla);
      }
      return carValue === val;
    });
    return matchesFilters && matchesSearch(car);
  });
});

function matchesSearch(car) {
  if (!searchTerm.value) return true;
  const searchLower = searchTerm.value.toLowerCase();
  return Object.values(car).some((val) => {
    if (typeof val === 'object' && val !== null) {
      return Object.values(val).some(
        (nestedVal) =>
          (typeof nestedVal === 'string' || typeof nestedVal === 'number') &&
          String(nestedVal).toLowerCase().includes(searchLower)
      );
    }
    return (
      (typeof val === 'string' || typeof val === 'number') &&
      String(val).toLowerCase().includes(searchLower)
    );
  });
}

const pageSize = 8;
const currentPage = ref(1);
const totalPages = computed(() => Math.ceil(filteredCars.value.length / pageSize));
const paginatedCars = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filteredCars.value.slice(start, start + pageSize);
});

function nextPage() {
  if (currentPage.value < totalPages.value) currentPage.value++;
}
function prevPage() {
  if (currentPage.value > 1) currentPage.value--;
}

// ¡NUEVO! Función para llevar el vehículo a recepción
function goToReception(car) {
  // Guarda el vehículo seleccionado en el store
  receptionStore.setCar(car);
  // Navega a la siguiente página sin pasar datos por la URL
  router.push('/operations/reception/vehicleReception');
}

// Función para regresar a la vista de clientes
function goBackToClients() {
  // Resetea el store (opcional, pero buena práctica)
  receptionStore.resetReception();
  // Vuelve a la página anterior o a la ruta principal de selección de clientes
  router.back();
}
</script>

<style scoped>
/* Tu código CSS permanece sin cambios */
.page-container {
  max-width: 1450px;
  margin: 0 auto;
  padding: 20px;
}
.controls-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  margin-bottom: 25px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background-color: #f9f9f9;
}
.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.section-title {
  font-size: 2.25rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0;
}
.add-button {
  padding: 10px 15px;
  background-color: #2ecc71;
  color: white;
  border: none;
  border-radius: 9999px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}
.add-button:hover {
  background-color: #27ae60;
}
.hide-button {
  padding: 10px 15px;
  background-color: #93c5fd;
  color: white;
  border: none;
  border-radius: 9999px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: background-color 0.3s ease;
}
.hide-button:hover {
  background-color: #60a5fa;
}
.search-bar-container input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 16px;
}
.filter-chooser-container {
  display: flex;
  align-items: center;
  gap: 10px;
}
.filter-chooser-select {
  padding: 10px 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 14px;
  background-color: #fff;
}
.filters-container {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-top: 10px;
}
.filter-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.filter-header {
  display: flex;
  align-items: center;
  gap: 5px;
}
.filter-select {
  padding: 10px 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 14px;
  background-color: #fff;
}
.remove-filter-btn {
  background: #bdc3c7;
  color: white;
  border: none;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.cards-section {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-top: 15px;
}
.car-card {
  border: 1px solid #ccc;
  border-radius: 8px;
  overflow: hidden;
  text-align: left;
  background: #fff;
  transition: transform 0.2s;
  padding: 15px;
}
.car-card:hover {
  transform: scale(1.03);
}
.car-image {
  width: 100%;
  height: 160px;
  object-fit: cover;
  margin-bottom: 15px;
  border-radius: 4px;
}
.car-info div {
  margin: 5px 0;
  font-size: 14px;
}
.card-actions {
  margin-top: 15px;
  text-align: center;
}
.reception-button {
  padding: 10px 15px;
  background-color: #2e86c1;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  width: 100%;
}
.reception-button:hover {
  background-color: #21618c;
}
.reception-button-new {
  padding: 8px 16px;
  font-size: 14px;
  border-radius: 20px;
  background-color: #06b6d4;
  color: white;
  font-weight: bold;
  border: none;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  width: 100%;
  transition: background-color 0.2s ease-in-out, transform 0.1s ease-in-out;
}

.reception-button-new:hover {
  background-color: #0891b2;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  margin-top: 20px;
}
.pagination button {
  padding: 8px 16px;
  border-radius: 5px;
  border: 1px solid #ccc;
  cursor: pointer;
}
.no-results {
  text-align: center;
  margin-top: 50px;
  color: #888;
  font-style: italic;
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
.flex {
  display: flex;
}
.gap-4 {
  gap: 1rem;
}
</style>
