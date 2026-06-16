import { Prodfacturacliente } from "./prodfacturacliente";

export interface FacturaCliente {
    id: number; 
    cedula: number;
    nombreCliente: string;
    fecha: Date;
    cantidadTotal: number;
    total: number;
    productos: Prodfacturacliente[];
    vendedor: string;
    metodoPago: string;
    saldo: number;
    estaDevuelta: boolean;
}
