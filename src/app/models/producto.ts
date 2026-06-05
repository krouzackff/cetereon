export interface Producto {
  id:number;
  nombre: string;
  proveedor: string;
  precioAlPublico: number;
  codigo: number;
  stockMin: number;
  precioEncargo: number[];
  cantidadEncargo: number[]; 
}
