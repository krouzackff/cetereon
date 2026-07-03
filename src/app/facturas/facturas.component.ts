import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FacturaCliente } from '../models/factura-cliente';
import { CommonModule } from '@angular/common';
import { DatosService } from '../servicios/datos.service';
import { FacturaProveedor } from '../models/factura-proveedor';
import { Prodfacturaproveedor } from '../models/prodfacturaproveedor';
import { Prodfacturacliente } from '../models/prodfacturacliente';
import { Producto } from '../models/producto';
import { Usuario } from '../models/usuario';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-facturas',
  imports: [CommonModule, FormsModule],
  standalone: true,
  templateUrl: './facturas.component.html',
  styleUrls: ['./facturas.component.css']
})
export class FacturasComponent implements OnInit {
  
  // Variables principales
  facturasCliente: FacturaCliente[] = [];
  facturasClienteFiltradas: FacturaCliente[] = [];
  facturasProveedor: FacturaProveedor[] = [];
  facturasProveedorFiltradas: FacturaProveedor[] = [];
  
  desde: string = '';
  hasta: string = '';
  
  // Filtros
  usuarioSeleccionado: string = '';
  opcionesUsuario: string[] = [];

  inpId: string = '';
  
  opcionesMenu: string[] = ['Ventas', 'Encargos'];
  opcionSeleccionada: string = this.opcionesMenu[0];
  
  mostrarFacturasProveedor: boolean = false;
  mostrarFacturasVentas: boolean = true;
  
  modalProductosVentas: boolean = false;
  modalProductosEncargo: boolean = false;
  
  prodFacturasPro: Prodfacturaproveedor[] = [];
  prodFacturasVentas: Prodfacturacliente[] = [];

  constructor(private datosService: DatosService) {
    // Cargar opciones de usuarios (vendedores)
    const usuarios: Usuario[] = this.datosService.getArray('usuarios') || [];
    this.opcionesUsuario = usuarios.map(u => u.nombre);
    // Agregar opción "Todos"
    this.opcionesUsuario.unshift('Todos');
  }

  ngOnInit() {
    this.cargarFacturasCliente();
  }

  // 📥 Cargar todas las facturas de clientes
  cargarFacturasCliente(): void {
    this.facturasCliente = this.datosService.getArray('facturasC') || [];
    this.facturasCliente.reverse();
    this.aplicarFiltros();
  }

  // 🔍 Aplicar todos los filtros (usuario + fechas)
  aplicarFiltros(): void {
    let facturas = [...this.facturasCliente];

    // 1. Filtrar por usuario (vendedor)
    if (this.usuarioSeleccionado && this.usuarioSeleccionado !== 'Todos') {
      facturas = facturas.filter(f => f.vendedor === this.usuarioSeleccionado);
    }

    // 2. Filtrar por fechas
    if (this.desde && this.hasta) {
      const fechaDesde = new Date(this.desde);
      const fechaHasta = new Date(this.hasta);
      fechaHasta.setHours(23, 59, 59);

      facturas = facturas.filter(f => {
        const fechaFactura = new Date(f.fecha);
        return fechaFactura >= fechaDesde && fechaFactura <= fechaHasta;
      });
    } else if (this.desde) {
      const fechaDesde = new Date(this.desde);
      facturas = facturas.filter(f => new Date(f.fecha) >= fechaDesde);
    } else if (this.hasta) {
      const fechaHasta = new Date(this.hasta);
      fechaHasta.setHours(23, 59, 59);
      facturas = facturas.filter(f => new Date(f.fecha) <= fechaHasta);
    }

    this.facturasClienteFiltradas = facturas;
  }

  // 🔄 Cambiar entre Ventas y Encargos
  cambiarOpcion() {
    if (this.opcionSeleccionada === this.opcionesMenu[0]) {
      this.mostrarFacturasVentas = true;
      this.mostrarFacturasProveedor = false;
      this.cargarFacturasCliente();
    } else {
      this.mostrarFacturasVentas = false;
      this.mostrarFacturasProveedor = true;
      this.facturasProveedor = this.datosService.getArray('facturasP') || [];
      this.facturasProveedor.reverse();
    }
  }

  // 🎯 Generar reporte con filtros actuales
  generar(): void {
    if (this.mostrarFacturasVentas) {
      this.cargarFacturasCliente();
    }
  }

  // 📥 Descargar Excel (usando los datos filtrados)
  descargarExcel(): void {
    if (this.facturasClienteFiltradas.length === 0) {
        alert('No hay datos para exportar. Aplica los filtros primero.');
        return;
    }

    try {
        // 1. Preparar los datos para Excel
        const datosParaExcel = this.facturasClienteFiltradas.map((factura, index) => ({
            'ID': factura.id,
            'Fecha': new Date(factura.fecha).toLocaleString(),
            'Cliente': factura.nombreCliente,
            'Cédula': factura.cedula,
            'Vendedor': factura.vendedor,
            'Productos': factura.cantidadTotal,
            'Total': factura.total,
            'Método Pago': factura.metodoPago,
            'Saldo': factura.saldo || 0,
            'Estado': factura.estaDevuelta ? 'DEVUELTA' : 'ACTIVA'
        }));

        // 2. Crear el libro de trabajo
        const wb = XLSX.utils.book_new();

        // 3. Convertir datos a hoja de cálculo
        const ws = XLSX.utils.json_to_sheet(datosParaExcel);

        // 4. Ajustar ancho de columnas
        const colWidths = [
            { wch: 10 },  // ID
            { wch: 20 },  // Fecha
            { wch: 25 },  // Cliente
            { wch: 15 },  // Cédula
            { wch: 15 },  // Vendedor
            { wch: 12 },  // Productos
            { wch: 15 },  // Total
            { wch: 15 },  // Método Pago
            { wch: 12 },  // Saldo
            { wch: 12 }   // Estado
        ];
        ws['!cols'] = colWidths;

        // 5. Agregar hoja al libro
        XLSX.utils.book_append_sheet(wb, ws, 'Facturas');

        // 6. Generar nombre de archivo
        const fecha = new Date().toISOString().slice(0, 10);
        const nombreArchivo = `facturas_${fecha}.xlsx`;

        // 7. Descargar el archivo
        XLSX.writeFile(wb, nombreArchivo);


    } catch (error) {
        console.error('Error al exportar Excel:', error);
        alert('❌ Error al generar el archivo Excel');
    }
}

  // 📦 Abrir modal de productos de encargo
  abrirModalProductosEncargo(indice: number) {
    this.modalProductosEncargo = true;
    this.prodFacturasPro = this.facturasProveedor[indice].productos;
  }

  cerrarModalProductosEncargo() {
    this.modalProductosEncargo = false;
    this.prodFacturasPro = [];
  }

  // 📦 Abrir modal de productos de venta
  abrirModalProductosVentas(indice: number) {
    this.modalProductosVentas = true;
    this.prodFacturasVentas = this.facturasClienteFiltradas[indice].productos;
  }

  cerrarModalProductosVentas() {
    this.modalProductosVentas = false;
    this.prodFacturasVentas = [];
  }

  // ↩️ Devolución de factura
  devolucion(i: number): void {
    const factura = this.facturasClienteFiltradas[i];
    
    if (factura.estaDevuelta === true) {
      alert('⚠️ Esta factura ya fue devuelta');
      return;
    }

    // Confirmar devolución
    if (!confirm(`¿Estás seguro de devolver la factura N. ${factura.id}?`)) {
      return;
    }

    factura.estaDevuelta = true;
    
    // Devolver productos al inventario
    let productos: Producto[] = this.datosService.getArray('productos') || [];
    factura.productos.forEach(pf => {
      productos.forEach(p => {
        if (pf.codigo === p.codigo) {
          p.cantidadEncargo.push(pf.cantidad);
        }
      });
    });

    // Devolver dinero según método de pago
    if (factura.metodoPago === 'EFECTIVO') {
      let efectivoEnCaja: number = Number(this.datosService.getItem('efectivoEnCaja')) || 0;
      efectivoEnCaja -= factura.total;
      this.datosService.setItem('efectivoEnCaja', efectivoEnCaja);
    } else if (factura.metodoPago === 'TRANSFERENCIA') {
      let transferenciaEnCaja: number = Number(this.datosService.getItem('transferenciaEnCaja')) || 0;
      transferenciaEnCaja -= factura.total;
      this.datosService.setItem('transferenciaEnCaja', transferenciaEnCaja);
    } else {
      factura.saldo = 0;
    }

    // Guardar cambios
    this.datosService.setArray('productos', productos);
    this.datosService.setArray('facturasC', this.facturasCliente);

    // Registrar en historial
    const usuarioEnUso: Usuario = this.datosService.getItemTemp('usuarioActual');
    const razon = prompt('Motivo de la devolución:') || 'Sin motivo';
    const fecha = new Date().toLocaleString();
    let historial: string = this.datosService.getItem('historial') || '';
    historial = `El usuario: ${usuarioEnUso?.usuario || 'Sistema'} ha devuelto la factura N. ${factura.id} el ${fecha} motivo: ${razon}\n\n${historial}`;
    this.datosService.setItem('historial', historial);

    // Refrescar lista
    this.cargarFacturasCliente();

    alert(`✅ Factura N. ${factura.id} devuelta correctamente`);
  }

  buscarPorIdVenta(): void{
    this.facturasClienteFiltradas = this.facturasCliente.filter(f => f.id === Number(this.inpId));
    return
  }

  buscarPorIdEncargo(): void{
    this.facturasProveedorFiltradas = this.facturasProveedor.filter(f => f.id === Number(this.inpId));
    return;
  }
}