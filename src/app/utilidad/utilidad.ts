import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatosService } from '../servicios/datos.service';
import { Prodfacturacliente } from '../models/prodfacturacliente';
import { FacturaCliente } from '../models/factura-cliente';
import * as XLSX from 'xlsx';
import { Usuario } from '../models/usuario';

@Component({
    selector: 'app-utilidad',
    imports: [CommonModule, FormsModule],
    templateUrl: './utilidad.html',
    styleUrl: './utilidad.css'
})
export class Utilidad {
    constructor(private datosService: DatosService) {
        this.facturas = this.datosService.getArray('facturasC') || [];
    }

    utilidades: Prodfacturacliente[] = [];
    facturas: FacturaCliente[] = []

    desde: string = '';
    hasta: string = '';

    mensajeAlerta: string = '';
    modalAlerta: boolean = false;


    generar(): void {
        const usuario: Usuario = this.datosService.getItemTemp('usuarioActual');
        if (usuario.rol !== 'ADMIN') {
            this.alerta('Solo los administradores pueden generar reportes de utilidades');
            return;
        }

        if (!this.desde || !this.hasta) {
            this.alerta('Debe seleccionar un rango de fechas');
            return;
        }

        const fechaDesde = new Date(this.desde);
        fechaDesde.setHours(0, 0, 0)
        const fechaHasta = new Date(this.hasta);
        fechaHasta.setHours(23, 59, 59);

        const facturasFiltradas = this.facturas.filter(factura => {
            const fechaFactura = new Date(factura.fecha);
            return fechaFactura >= fechaDesde && fechaFactura <= fechaHasta;
        });

        console.log(facturasFiltradas);

        if (facturasFiltradas.length === 0) {
            this.alerta('No hay facturas en el rango seleccionado');
            this.utilidades = [];
            return;
        }

        // Clave = "codigo|precioVenta|precioEncargo" (sin nombre)
        const mapaUtilidades = new Map<string, Prodfacturacliente>();

        facturasFiltradas.forEach(factura => {
            if (!factura.estaDevuelta) {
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
            }
        });

        this.utilidades = Array.from(mapaUtilidades.values());
    }

    descargarExcel(): void {
        if (this.utilidades.length === 0) {
            this.alerta('No hay datos para exportar. Primero genere el reporte.');
            return;
        }


        const datosParaExcel = this.utilidades.map((item, index) => ({
            'ID': index + 1,
            'Producto': item.nombre,
            'Código': item.codigo,
            'Costo Fábrica': item.precioEncargo,
            'Precio Venta': item.precioVenta,
            'Cantidad Vendida': item.cantidad,
            'Total precio fabrica': item.precioEncargo * item.cantidad,
            'Total precio venta': item.precioVenta * item.cantidad,
            'Ganancia Unitaria': item.precioVenta - item.precioEncargo,
            'Ganancia Total': (item.precioVenta - item.precioEncargo) * item.cantidad
        }));


        const wb = XLSX.utils.book_new();

        const ws = XLSX.utils.json_to_sheet(datosParaExcel);

        const colWidths = [
            { wch: 30 },
            { wch: 15 },
            { wch: 18 },
            { wch: 18 },
            { wch: 18 },
            { wch: 18 },
            { wch: 18 },
            { wch: 18 },
            { wch: 18 }
        ];
        ws['!cols'] = colWidths;

        XLSX.utils.book_append_sheet(wb, ws, 'Utilidades');

        const nombreArchivo = `utilidades_${this.desde}_a_${this.hasta}.xlsx`;
        XLSX.writeFile(wb, nombreArchivo);
    }

    // En utilidad.ts
    obtenerSuma(campo: 'precioEncargo' | 'precioVenta' | 'cantidad'): number {
        return this.utilidades.reduce((acumulador, item) => acumulador + item[campo], 0);
    }

    // Suma total (precio * cantidad)
    obtenerSumaTotal(campo: 'precioEncargo' | 'precioVenta'): number {
        return this.utilidades.reduce((acumulador, item) => acumulador + (item[campo] * item.cantidad), 0);
    }

    // Ganancia total
    obtenerGananciaTotal(): number {
        return this.utilidades.reduce((acumulador, item) =>
            acumulador + (item.cantidad * item.precioVenta - item.cantidad * item.precioEncargo), 0
        );
    }

    cerrarModalAlerta(): void {
        this.modalAlerta = false;
        this.mensajeAlerta = '';
        return
    }

    alerta(alerta: string): void {
        this.mensajeAlerta = alerta;
        this.modalAlerta = true;
        return
    }
}

