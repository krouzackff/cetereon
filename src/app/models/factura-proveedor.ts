import { Prodfacturaproveedor } from "./prodfacturaproveedor";

export interface FacturaProveedor {
    id: number; 
    proveedorNit: string;
    nombreProveedor: string;
    fecha: Date;
    cantidadTotal: number;
    total: number;
    productos: Prodfacturaproveedor[];
    estaDevuelta: boolean;
}
