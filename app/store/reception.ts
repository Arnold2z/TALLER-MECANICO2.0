// stores/reception.ts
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
  carImages: string[]; // <-- Añado la propiedad para las imágenes
}

export const useReceptionStore = defineStore('reception', {
  state: (): ReceptionState => ({
    client: null,
    car: null,
    checklist: [],
    commonChecks: [
      "Motor",
      "Frenos",
      "Aceite",
      "Suspensión",
      "Llantas",
      "Luces",
      "AC",
      "Carrocería",
      "Interior",
      "Tacómetro",
      "Parabrisas",
      "Radio"
    ],
    isFetchingChecks: false,
    serviceAdvisorNotes: '',
    customerNotes: '',
    carImages: [], // <-- Inicializo el array vacío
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
      this.carImages = []; // <-- Reseteo las imágenes al finalizar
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
  },
});
