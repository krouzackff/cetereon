import { Prodfacturaproveedor } from "./prodfacturaproveedor";

export interface FacturaProveedor {
    id: number; 
    proveedorNit: number;
    nombreProveedor: string;
    fecha: Date;
    cantidadTotal: number;
    total: number;
    productos: Prodfacturaproveedor[];
}
