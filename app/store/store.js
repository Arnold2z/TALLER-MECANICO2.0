import { defineStore } from 'pinia';
import { v4 as uuidv4 } from 'uuid';

export const useReceptionStore = defineStore('reception', {
  state: () => ({
    receptions: [],
    mechanics: [
      { id: 'mech-1', name: 'Juan Pérez' },
      { id: 'mech-2', name: 'María López' },
      { id: 'mech-3', name: 'Carlos Ruiz' }
    ],
    clients: [
      { id: 'client-1', name: 'Andrés', identification: '00090105871' },
      { id: 'client-2', name: 'Luis Sánchez', identification: '1234567890' },
      { id: 'client-3', name: 'Empresa Innova', identification: '314717601' },
      { id: 'client-4', name: 'Ana García', identification: '9876543210' },
      { id: 'client-5', name: 'Luis Pérez', identification: '1122334455' }
    ],
    selectedClient: null,
  }),

  actions: {
    addReception(receptionData) {
      const newReception = {
        id: uuidv4(),
        ...receptionData,
        date: new Date().toLocaleDateString('es-HN'),
        assignedMechanic: null,
        assignedCone: null, // Nuevo campo para el cono
        motorist: receptionData.motorist || '', // Nuevo campo para motorista
        legalRepresentative: receptionData.legalRepresentative || '', // Nuevo campo para representante legal
      };
      this.receptions.push(newReception);
      this.saveReceptionsToLocalStorage();
      return newReception;
    },

    saveReceptionsToLocalStorage() {
      localStorage.setItem('receptions', JSON.stringify(this.receptions));
    },

    loadReceptionsFromLocalStorage() {
      const storedReceptions = localStorage.getItem('receptions');
      if (storedReceptions) {
        this.receptions = JSON.parse(storedReceptions);
      }
    },

    updateMechanicAssignment(receptionId, mechanicId) {
      const reception = this.receptions.find(r => r.id === receptionId);
      if (reception) {
        reception.assignedMechanic = mechanicId;
        this.saveReceptionsToLocalStorage();
      }
    },

    // Nueva acción para asignar el cono
    updateConeAssignment(receptionId, coneId) {
      const reception = this.receptions.find(r => r.id === receptionId);
      if (reception) {
        reception.assignedCone = coneId;
        this.saveReceptionsToLocalStorage();
      }
    },

    removeReception(receptionId) {
      this.receptions = this.receptions.filter(r => r.id !== receptionId);
      this.saveReceptionsToLocalStorage();
    },

    setSelectedClient(client) {
      this.selectedClient = client;
    },

    clearSelectedClient() {
      this.selectedClient = null;
    }
  },
});
