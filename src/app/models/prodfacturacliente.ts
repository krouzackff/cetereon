export interface Prodfacturacliente {
    nombre: string;
    codigo: number;
    cantidad: number;
    precioEncargo: number;
    precioVenta: number;
}

// este modelo representa uno o varios productos de un mismo tipo tienen que coincidir en codigo 
// nombre y precio de venta
