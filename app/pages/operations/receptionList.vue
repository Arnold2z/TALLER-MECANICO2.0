<template>
  <UDashboardPanel class="overflow-auto">
    <UDashboardNavbar title="Listado de Recepciones">
      <template #leading>
        <UDashboardSidebarCollapse />
      </template>
      <template #panel>
        <UButton
          icon="i-heroicons-wrench-screwdriver"
          label="Detalles del Vehículo"
          @click="toggleVehicleDetails"
        />
      </template>
    </UDashboardNavbar>

    <div class="flex h-[calc(100vh-8rem)]">
      <div class="w-1/5 bg-gray-50 border-r border-gray-200 p-4 flex flex-col items-center gap-4">
        <h3 class="text-lg font-semibold text-gray-700">Recursos Disponibles</h3>
        <div class="w-full flex flex-col items-center gap-4">
          <h4 class="text-md font-semibold text-gray-600">Mecánicos</h4>
          <div v-for="mechanic in mechanics" :key="mechanic.id"
            class="resource-card bg-white p-4 rounded-lg shadow-md cursor-grab active:cursor-grabbing w-full text-center"
            draggable="true" @dragstart="handleDragStart($event, mechanic.id, 'mechanic')">
            {{ mechanic.name }}
          </div>
        </div>
        <div class="w-full flex flex-col items-center gap-4 mt-4">
          <h4 class="text-md font-semibold text-gray-600">Conos de Identificación</h4>
          <div v-for="cone in cones" :key="cone.id"
            class="resource-card bg-white p-4 rounded-lg shadow-md cursor-grab active:cursor-grabbing w-full text-center"
            draggable="true" @dragstart="handleDragStart($event, cone.id, 'cone')">
            Cono #{{ cone.id }}
          </div>
        </div>
      </div>

      <div class="flex-1 p-4">
        <DxDataGrid
          :data-source="receptions"
          :show-borders="true"
          :row-alternation-enabled="true"
          :show-row-lines="true"
          :allow-column-resizing="true"
          :column-auto-width="true"
          :no-data-text="isLoading ? 'Cargando recepciones...' : 'No hay recepciones registradas.'"
        >
          <DxColumn data-field="clientName" caption="Cliente" :allow-filtering="true" />
          <DxColumn data-field="carPlate" caption="Placa" :allow-filtering="true" />
          <DxColumn data-field="carBrand" caption="Marca" :allow-filtering="true" />
          <DxColumn data-field="receptionDate" caption="Fecha de Recepción" data-type="date" format="shortDate" :allow-filtering="true" />

          <DxColumn
            data-field="coneId"
            caption="Cono Asignado"
            :allow-sorting="false"
            :allow-filtering="false"
            cell-template="cone-cell"
          />

          <DxColumn
            data-field="assignedMechanic"
            caption="Mecánico Asignado"
            :allow-sorting="false"
            :allow-filtering="false"
            cell-template="mechanic-cell"
          />

          <DxColumn
            caption="Acciones"
            cell-template="actions-cell"
            :allow-sorting="false"
            :allow-filtering="false"
          />

          <template #cone-cell="{ data }">
            <div
              class="drop-area h-full w-full flex items-center justify-center p-2 rounded"
              @dragover.prevent
              @drop="handleDrop($event, data.data.id, 'cone')"
            >
              {{ getConeNameById(data.data.coneId) || 'Arrastra un cono' }}
            </div>
          </template>

          <template #mechanic-cell="{ data }">
            <div
              class="drop-area h-full w-full flex items-center justify-center p-2 rounded"
              @dragover.prevent
              @drop="handleDrop($event, data.data.id, 'mechanic')"
            >
              {{ getMechanicNameById(data.data.assignedMechanic) || 'Arrastra un mecánico' }}
            </div>
          </template>

          <template #actions-cell="{ data }">
            <UButton icon="i-heroicons-document-arrow-down-20-solid" variant="ghost"
              @click="downloadDocument(data.data.id)" />
          </template>
        </DxDataGrid>
      </div>
    </div>
  </UDashboardPanel>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useReceptionStore } from '~/store/reception';
import { UDashboardPanel, UDashboardNavbar, UDashboardSidebarCollapse, UButton } from '#components';
import {
  DxDataGrid,
  DxColumn,
  DxFilterRow,
  DxPaging,
  DxPager,
} from 'devextreme-vue/data-grid';

interface Reception {
  id: number;
  clientName: string;
  carPlate: string;
  carBrand: string;
  receptionDate: string;
  assignedMechanic: string | null;
  coneId?: string | null;
  pdfBase64: string;
}

interface Mechanic {
  id: string;
  name: string;
}

interface Cone {
  id: string;
}

const receptionStore = useReceptionStore();
const receptions = ref<Reception[]>([]);
const isLoading = ref(false);

const mechanics = ref<Mechanic[]>([
  { id: 'm-1', name: 'Juan Pérez' },
  { id: 'm-2', name: 'María López' },
  { id: 'm-3', name: 'Carlos Ruiz' },
]);

const cones = ref<Cone[]>([
  { id: '1' },
  { id: '2' },
  { id: '3' },
  { id: '4' },
  { id: '5' },
]);

const draggedItemId = ref<string | null>(null);
const draggedType = ref<string | null>(null);

const handleDragStart = (event: DragEvent, itemId: string, itemType: string) => {
  if (event.dataTransfer) {
    event.dataTransfer.setData('text/plain', itemId);
    event.dataTransfer.setData('text/item-type', itemType);
    draggedItemId.value = itemId;
    draggedType.value = itemType;
  }
};

const handleDrop = (event: DragEvent, receptionId: number, dropType: string) => {
  event.preventDefault();
  const itemId = event.dataTransfer?.getData('text/plain');
  const itemType = event.dataTransfer?.getData('text/item-type');

  if (itemId && itemType === dropType) {
    if (dropType === 'mechanic') {
      updateMechanicAssignment(receptionId, itemId);
    } else if (dropType === 'cone') {
      updateConeAssignment(receptionId, itemId);
    }
  }
};

const getMechanicNameById = (mechanicId: string | null) => {
  const mechanic = mechanics.value.find(m => m.id === mechanicId);
  return mechanic ? mechanic.name : null;
};

const getConeNameById = (coneId: string | null) => {
  return coneId ? `Cono #${coneId}` : null;
};

const saveReceptionsToLocalStorage = (receptionsToSave: Reception[]) => {
  localStorage.setItem('receptions', JSON.stringify(receptionsToSave));
};

const loadReceptionsFromLocalStorage = (): Reception[] => {
  const storedReceptions = localStorage.getItem('receptions');
  return storedReceptions ? JSON.parse(storedReceptions) : [];
};

const fetchReceptions = async () => {
  isLoading.value = true;
  await new Promise(resolve => setTimeout(resolve, 1000));
  let fetchedReceptions = loadReceptionsFromLocalStorage();

  if (fetchedReceptions.length === 0) {
    fetchedReceptions = [
      { id: 1, clientName: 'Luis Sánchez', carPlate: 'ABC-123', carBrand: 'Toyota', receptionDate: '28/08/2025', assignedMechanic: null, coneId: null, pdfBase64: '' },
      { id: 2, clientName: 'Empresa Innova', carPlate: 'XYZ-987', carBrand: 'Ford', receptionDate: '27/08/2025', assignedMechanic: 'm-1', coneId: '1', pdfBase64: '' },
      { id: 3, clientName: 'Ana García', carPlate: 'PQR-456', carBrand: 'Honda', receptionDate: '26/08/2025', assignedMechanic: 'm-2', coneId: '2', pdfBase64: '' },
      { id: 4, clientName: 'Luis Pérez', carPlate: 'ZYX-987', carBrand: 'Kia', receptionDate: '26/08/2025', assignedMechanic: null, coneId: null, pdfBase64: '' },
    ];
  }

  if (receptionStore.lastCompletedReception) {
    const newReception = {
      id: receptionStore.lastCompletedReception.receptionId,
      clientName: receptionStore.lastCompletedReception.clientName,
      carPlate: receptionStore.lastCompletedReception.carPlate,
      carBrand: receptionStore.lastCompletedReception.carBrand,
      receptionDate: receptionStore.lastCompletedReception.receptionDate,
      assignedMechanic: receptionStore.lastCompletedReception.assignedMechanic,
      coneId: receptionStore.lastCompletedReception.coneId || null,
      pdfBase64: receptionStore.lastCompletedReception.pdfBase64,
    };
    fetchedReceptions.unshift(newReception);
    receptionStore.setLastCompletedReception(null);
  }

  receptions.value = fetchedReceptions;
  saveReceptionsToLocalStorage(receptions.value);
  isLoading.value = false;
};

const updateMechanicAssignment = (receptionId: number, mechanicId: string) => {
  const reception = receptions.value.find(r => r.id === receptionId);
  if (reception) {
    reception.assignedMechanic = mechanicId;
    saveReceptionsToLocalStorage(receptions.value);
    console.log(`Asignando la recepción #${receptionId} al mecánico ${mechanicId}`);
  }
};

const updateConeAssignment = (receptionId: number, coneId: string) => {
  const reception = receptions.value.find(r => r.id === receptionId);
  if (reception) {
    reception.coneId = coneId;
    saveReceptionsToLocalStorage(receptions.value);
    console.log(`Asignando la recepción #${receptionId} al cono #${coneId}`);
  }
};

const base64ToBlob = (base64: string, mimeType: string): Blob | null => {
  try {
    const base64Data = base64.split(',')[1];
    if (!base64Data) {
      console.error('La cadena Base64 no tiene el formato esperado.');
      return null;
    }
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  } catch (error) {
    console.error('Error al decodificar la cadena Base64:', error);
    return null;
  }
};

const downloadDocument = (receptionId: number) => {
  const reception = receptions.value.find(r => r.id === receptionId);
  if (reception && reception.pdfBase64) {
    const pdfBlob = base64ToBlob(reception.pdfBase64, 'application/pdf');
    if (pdfBlob) {
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Autorizacion_${reception.clientName}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      console.log(`Descargando documento para la recepción #${receptionId}`);
    } else {
      alert('Error al descargar el archivo. El formato de datos no es válido.');
    }
  } else {
    alert('No se encontró un archivo de autorización para esta recepción.');
  }
};

const toggleVehicleDetails = () => {
    // Aquí puedes agregar la lógica para mostrar los detalles del vehículo.
    // De momento, solo es una función de marcador de posición.
    console.log('Mostrar detalles del vehículo...');
};


onMounted(() => {
  fetchReceptions();
});
</script>
