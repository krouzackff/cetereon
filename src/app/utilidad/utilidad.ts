import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatosService } from '../servicios/datos.service';
import { Prodfacturacliente } from '../models/prodfacturacliente';
import { FacturaCliente } from '../models/factura-cliente';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-utilidad',
  imports: [CommonModule, FormsModule],
  templateUrl: './utilidad.html',
  styleUrl: './utilidad.css'
})
export class Utilidad {
  constructor(private datosService: DatosService){
    this.facturas = this.datosService.getArray('facturasC') || [];
  }

  utilidades: Prodfacturacliente[] = [];
  facturas: FacturaCliente[] = []

  desde: string = '';
  hasta: string = '';


    generar(): void {
        if (!this.desde || !this.hasta) {
            alert('Debe seleccionar un rango de fechas');
            return;
        }

        const fechaDesde = new Date(this.desde);
        const fechaHasta = new Date(this.hasta);
        fechaHasta.setHours(23, 59, 59);

        const facturasFiltradas = this.facturas.filter(factura => {
            const fechaFactura = new Date(factura.fecha);
            return fechaFactura >= fechaDesde && fechaFactura <= fechaHasta;
        });

        console.log(facturasFiltradas);

        if (facturasFiltradas.length === 0) {
            alert('No hay facturas en el rango seleccionado');
            this.utilidades = [];
            return;
        }

        // Clave = "codigo|precioVenta|precioEncargo" (sin nombre)
        const mapaUtilidades = new Map<string, Prodfacturacliente>();

        facturasFiltradas.forEach(factura => {
            factura.productos.forEach(producto => {
                const clave = `${producto.codigo}|${producto.precioVenta}|${producto.precioEncargo}`;
                
                if (mapaUtilidades.has(clave)) {
                    const existente = mapaUtilidades.get(clave)!;
                    existente.cantidad += producto.cantidad;
                    // El nombre puede tomar el más reciente o el primero (opcional)
                    existente.nombre = producto.nombre; // Actualizar al último nombre
                } else {
                    mapaUtilidades.set(clave, {
                        nombre: producto.nombre,
                        codigo: producto.codigo,
                        cantidad: producto.cantidad,
                        precioEncargo: producto.precioEncargo,
                        precioVenta: producto.precioVenta
                    });
                }
            });
        });

        this.utilidades = Array.from(mapaUtilidades.values());
    }

    // En tu componente utilidad.component.ts


// ... resto de tu código

    descargarExcel(): void {
        if (this.utilidades.length === 0) {
            alert('No hay datos para exportar. Primero genere el reporte.');
            return;
        }

        // 1. Preparar los datos para Excel (array de objetos planos)
        const datosParaExcel = this.utilidades.map((item, index) => ({
            'ID': index + 1,
            'Producto': item.nombre,
            'Código': item.codigo,
            'Costo Fábrica': item.precioEncargo,
            'Precio Venta': item.precioVenta,
            'Cantidad Vendida': item.cantidad,
            'Ganancia Unitaria': item.precioVenta - item.precioEncargo,
            'Ganancia Total': (item.precioVenta - item.precioEncargo) * item.cantidad
        }));

        // 2. Crear un libro de trabajo (workbook)
        const wb = XLSX.utils.book_new();

        // 3. Convertir los datos a hoja de cálculo
        const ws = XLSX.utils.json_to_sheet(datosParaExcel);

        // 4. Opcional: Ajustar el ancho de las columnas
        const colWidths = [
            { wch: 8 },   // ID
            { wch: 30 },  // Producto
            { wch: 15 },  // Código
            { wch: 18 },  // Costo
            { wch: 18 },  // Precio Venta
            { wch: 18 },  // Cantidad
            { wch: 18 },  // Ganancia Unitaria
            { wch: 18 }   // Ganancia Total
        ];
        ws['!cols'] = colWidths;

        // 5. Agregar la hoja al libro
        XLSX.utils.book_append_sheet(wb, ws, 'Utilidades');

        // 6. Generar el archivo y descargar
        const nombreArchivo = `utilidades_${this.desde}_a_${this.hasta}.xlsx`;
        XLSX.writeFile(wb, nombreArchivo);
    }
}
