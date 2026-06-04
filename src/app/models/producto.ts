export interface Producto {
  nombre: string;
  proveedor: string;
  precioAlPublico: number;
  codigo: number;
  stockMin: number;
  precioEncargo: number[];
  cantidadEncargo: number[]; 
}
