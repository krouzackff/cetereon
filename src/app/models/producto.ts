export interface Producto {
  id:number;
  nombre: string;
  proveedor: string;
  precioAlPublico: number;
  codigo: string;
  stockMin: number;
  precioEncargo: number[];
  cantidadEncargo: number[]; 
}
