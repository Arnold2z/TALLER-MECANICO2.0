// ~/types/reception.ts

export interface NaturalClient {
  id: number;
  nombre: string;
  apellido: string;
  telefono: string;
  correo: string;
}

export interface JuridicalClient {
  id: number;
  empresaNombre: string;
  contactoNombre: string;
  contactoTelefono: string;
  contactoCorreo: string;
}

export type Client = NaturalClient | JuridicalClient;

export interface ReceptionCar {
  id_cliente: number;
  placa: string;
  modelo: string;
  marca: string;
  year: number;
  estilo: string;
  transmision: string;
  traccion: string;
  combustible: string;
  colorPrimario: string;
  colorSecundario: string;
  kilometraje: number;
  porcentajeGasolina: number;
  porcentajeTemperatura: number;
  porcentajeAceite: number;
  numeroChasis: string;
  numeroMotor: string;
  tipoAceite: string;
  marcaFiltroAceite: string;
  activoFlotilla: string;
  aseguradora: {
    nombre: string;
    contacto: string;
    poliza: string;
    nombreAsegurado: string;
    numeroAviso: string;
  };
  imageUrl: string;
}

export interface ChecklistItem {
  id: number;
  nombre: string;
  estado: string | null;
}


export type ChecklistStatus = 'ok' | 'problem' | 'missing' | 'exclamation' | null;
