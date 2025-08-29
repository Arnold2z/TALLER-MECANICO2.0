// store/reception.ts
import { defineStore } from 'pinia';
import type { Client, ReceptionCar, ChecklistItem, ChecklistStatus } from '~/types/reception';

interface ReceptionState {
  client: Client | null;
  car: ReceptionCar | null;
  checklist: ChecklistItem[];
  commonChecks: string[];
  isFetchingChecks: boolean;
  serviceAdvisorNotes: string;
  customerNotes: string;
  carImages: string[];
  lastCompletedReception: {
    clientName: string;
    carPlate: string;
    carBrand: string;
    receptionDate: string;
    receptionId: number;
    assignedMechanic: string | null;
    pdfBase64: string;
    coneId?: string | null; // NUEVA PROPIEDAD
  } | null;
  // NUEVAS PROPIEDADES PARA FLOTAS
  isFleet: boolean;
  fleetContactName: string;
  fleetLegalRep: string;
  // NUEVA PROPIEDAD PARA CONOS
  coneId: string | null;
}

export const useReceptionStore = defineStore('reception', {
  state: (): ReceptionState => ({
    client: null,
    car: null,
    checklist: [],
    commonChecks: [
      "Motor", "Frenos", "Aceite", "Suspensión", "Llantas", "Luces",
      "AC", "Carrocería", "Interior", "Tacómetro", "Parabrisas", "Radio"
    ],
    isFetchingChecks: false,
    serviceAdvisorNotes: '',
    customerNotes: '',
    carImages: [],
    lastCompletedReception: null,
    // INICIALIZACIÓN DE LAS NUEVAS PROPIEDADES
    isFleet: false,
    fleetContactName: '',
    fleetLegalRep: '',
    coneId: null,
  }),
  getters: {
    clientName(): string | null {
      if (!this.client) return null;
      return 'nombre' in this.client ? this.client.nombre : this.client.empresaNombre;
    },
    clientPhone(): string | null {
      if (!this.client) return null;
      return 'telefono' in this.client ? this.client.telefono : this.client.contactoTelefono;
    },
  },
  actions: {
    async fetchCommonChecks() {
      console.log('Using local common checks. No network request made.');
    },
    setClient(client: Client) {
      this.client = client;
    },
    setCar(car: ReceptionCar) {
      this.car = car;
      this.initializeChecklist();
    },
    resetReception() {
      this.client = null;
      this.car = null;
      this.checklist = [];
      this.serviceAdvisorNotes = '';
      this.customerNotes = '';
      this.carImages = [];
      this.isFleet = false;
      this.fleetContactName = '';
      this.fleetLegalRep = '';
      this.coneId = null;
    },
    initializeChecklist() {
      if (this.commonChecks.length > 0) {
        this.checklist = this.commonChecks.map((name, index) => ({
          id: index + 1,
          nombre: name,
          estado: 'No Chequeado',
        }));
      }
    },
    updateChecklistStatus(nombre: string, estado: ChecklistStatus) {
      const item = this.checklist.find(c => c.nombre === nombre);
      if (item) {
        item.estado = estado;
      }
    },
    addChecklistCategory(name: string) {
      const exists = this.checklist.some((c) => c.nombre.toLowerCase() === name.toLowerCase());
      if (!exists) {
        const newId = this.checklist.length ? Math.max(...this.checklist.map((c) => c.id)) + 1 : 1;
        this.checklist.push({ id: newId, nombre: name, estado: 'No Chequeado' });
      }
    },
    removeChecklistCategory(nombre: string) {
      this.checklist = this.checklist.filter(c => c.nombre !== nombre);
    },
    setServiceAdvisorNotes(notes: string) {
      this.serviceAdvisorNotes = notes;
    },
    setCustomerNotes(notes: string) {
      this.customerNotes = notes;
    },
    addCarImage(imageDataUrl: string) {
      this.carImages.push(imageDataUrl);
    },
    clearCarImages() {
      this.carImages = [];
    },
    setLastCompletedReception(data: ReceptionState['lastCompletedReception']) {
      this.lastCompletedReception = data;
      localStorage.setItem('lastCompletedReception', JSON.stringify(data));
    },
    loadLastCompletedReception() {
      const storedData = localStorage.getItem('lastCompletedReception');
      if (storedData) {
        this.lastCompletedReception = JSON.parse(storedData);
      }
    },
    // NUEVA ACCIÓN para establecer el tipo de cliente Flota
    setIsFleet(isFleet: boolean) {
      this.isFleet = isFleet;
    },
    // NUEVA ACCIÓN para establecer el cono
    setCone(coneId: string) {
      this.coneId = coneId;
    },
  },
});
