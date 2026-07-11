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
import { Cliente } from '../models/cliente';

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
  usuarioSeleccionado: string = 'Todos';
  opcionesUsuario: string[] = [];

  inpId: string = '';
  inpIdEncargo: string = '';

  opcionesMenu: string[] = ['Ventas', 'Encargos'];
  opcionSeleccionada: string = this.opcionesMenu[0];

  mostrarFacturasProveedor: boolean = false;
  mostrarFacturasVentas: boolean = true;

  modalProductosVentas: boolean = false;
  modalProductosEncargo: boolean = false;

  prodFacturasPro: Prodfacturaproveedor[] = [];
  prodFacturasVentas: Prodfacturacliente[] = [];

  // filtros para proveedores
  proveedorSeleccionado: string = '';
  opcionesProveedor: string[] = [];

  mensajeAlerta: string = '';
  modalAlerta: boolean = false;
  modalPrompt: boolean = false;
  inputPrompt: string = '';
  decision: boolean = false;
  modalConfirm: boolean = false;
  ruta: string = '';

  indiceTabla: number = -1;
  indexFactura: number = -1;

  constructor(private datosService: DatosService) {
    // cargar opciones de usuarios (vendedores)
    const usuarios: Usuario[] = this.datosService.getArray('usuarios') || [];
    this.opcionesUsuario = usuarios.map(u => u.nombre);
    this.opcionesUsuario.unshift('Todos');

    // cargar opciones de proveedores
    this.cargarOpcionesProveedores();
  }

  ngOnInit() {
    this.cargarFacturasCliente();
  }

  // cargar todas las facturas de clientes
  cargarFacturasCliente(): void {
    this.facturasCliente = this.datosService.getArray('facturasC') || [];
    this.facturasClienteFiltradas = [...this.facturasCliente];
    this.facturasClienteFiltradas.reverse();
    this.deshacerFacturasProveedor();
    this.aplicarFiltrosVentas();
  }

  deshacerFacturasProveedor(): void {
    this.facturasProveedor = [];
    this.facturasProveedorFiltradas = [];
    return
  }

  deshacerFacturasCliente(): void {
    this.facturasCliente = [];
    this.facturasClienteFiltradas = [];
    return;
  }

  // 📥 Cargar todas las facturas de proveedores
  cargarFacturasProveedor(): void {
    this.facturasProveedor = this.datosService.getArray('facturasP') || [];
    this.facturasProveedorFiltradas = [...this.facturasProveedor];
    this.facturasProveedorFiltradas.reverse();
    this.deshacerFacturasCliente();
  }

  // 🔍 Aplicar todos los filtros (usuario + fechas) para Ventas
  aplicarFiltrosVentas(): void {
    // 1. Filtrar por usuario (vendedor)
    if (this.usuarioSeleccionado && this.usuarioSeleccionado !== 'Todos') {
      this.facturasClienteFiltradas = this.facturasCliente.filter(f => f.vendedor === this.usuarioSeleccionado);
    }

    // 2. Filtrar por fechas
    this.facturasClienteFiltradas = this.filtrarPorFechas(this.facturasClienteFiltradas);
  }

  // 🔍 Aplicar todos los filtros para Encargos (proveedores)
  aplicarFiltrosEncargos(): void {

    // 1. Filtrar por proveedor
    if (this.proveedorSeleccionado && this.proveedorSeleccionado !== 'Todos') {
      this.facturasProveedorFiltradas = this.facturasProveedor.filter(f => f.nombreProveedor === this.proveedorSeleccionado);
    }

    // 2. Filtrar por fechas
    this.facturasProveedorFiltradas = this.filtrarPorFechas(this.facturasProveedorFiltradas);
    return;
  }

  // 📅 Filtro común de fechas
  filtrarPorFechas(facturas: any[]): any[] {
    if (this.desde && this.hasta) {
      const fechaDesde = new Date(this.desde);
      const fechaHasta = new Date(this.hasta);
      fechaHasta.setHours(23, 59, 59);

      return facturas.filter(f => {
        const fechaFactura = new Date(f.fecha);
        return fechaFactura >= fechaDesde && fechaFactura <= fechaHasta;
      });
    } else if (this.desde) {
      const fechaDesde = new Date(this.desde);
      return facturas.filter(f => new Date(f.fecha) >= fechaDesde);
    } else if (this.hasta) {
      const fechaHasta = new Date(this.hasta);
      fechaHasta.setHours(23, 59, 59);
      return facturas.filter(f => new Date(f.fecha) <= fechaHasta);
    }
    return facturas;
  }

  // 📋 Cargar opciones de proveedores
  cargarOpcionesProveedores(): void {
    const proveedores = this.datosService.getArray('proveedores') || [];
    this.opcionesProveedor = proveedores.map((p: any) => p.nombre);
    this.opcionesProveedor.unshift('Todos');
    return;
  }

  // cambiar entre Ventas y Encargos
  cambiarOpcion() {
    if (this.opcionSeleccionada === this.opcionesMenu[0]) {
      this.mostrarFacturasVentas = true;
      this.mostrarFacturasProveedor = false;
      this.cargarFacturasCliente();
      this.inpId = '';
    } else {
      this.mostrarFacturasVentas = false;
      this.mostrarFacturasProveedor = true;
      this.cargarFacturasProveedor();
      this.inpIdEncargo = '';
    }
  }

  // 🎯 Generar reporte con filtros actuales
  generar(): void {
    if (this.mostrarFacturasVentas) {
      this.aplicarFiltrosVentas();
    } else {
      this.aplicarFiltrosEncargos();
    }
  }

  buscarPorIdVenta(): void {
    this.facturasClienteFiltradas = this.facturasCliente.filter(f =>
      f.id === Number(this.inpId)
    );
  }

  buscarPorIdEncargo(): void {
    this.facturasProveedorFiltradas = this.facturasProveedor.filter(f =>
      f.id === Number(this.inpIdEncargo)
    );
  }

  // 📥 Descargar Excel (usando los datos filtrados)
  descargarExcel(): void {
    if (this.facturasClienteFiltradas.length === 0) {
      this.alerta('No hay datos para exportar. Aplica los filtros primero.');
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
      this.alerta('❌ Error al generar el archivo Excel');
    }
  }

  // 📦 Abrir modal de productos de encargo
  abrirModalProductosEncargo(indice: number) {
    this.modalProductosEncargo = true;
    this.prodFacturasPro = this.facturasProveedorFiltradas[indice].productos;
  }

  cerrarModalProductosEncargo() {
    this.modalProductosEncargo = false;
    this.prodFacturasPro = [];
  }

  abrirModalProductosVentas(indice: number) {
    this.modalProductosVentas = true;
    this.prodFacturasVentas = this.facturasClienteFiltradas[indice].productos;
  }

  cerrarModalProductosVentas() {
    this.modalProductosVentas = false;
    this.prodFacturasVentas = [];
  }

  verificarDevolucion(i: number): void {
    const usuario: Usuario = this.datosService.getItemTemp('usuarioActual');

    const indexFactura = this.facturasCliente.findIndex(f => f.id === this.facturasClienteFiltradas[i].id)

    if (this.facturasCliente[indexFactura].estaDevuelta === true) {
      this.alerta('⚠️ Esta factura ya fue devuelta');
      return;
    }


    //  VERIFICAR QUE HAYA PASADO MENOS DE 30 MINUTOS
    const fechaFactura = new Date(this.facturasCliente[indexFactura].fecha);
    const fechaActual = new Date();
    const diferenciaMs = fechaActual.getTime() - fechaFactura.getTime();
    const diferenciaMinutos = Math.floor(diferenciaMs / 60000); // Convertir a minutos

    const vendedor: string = this.facturasCliente[indexFactura].vendedor

    if (diferenciaMinutos > 5 && usuario.rol !== "ADMIN") {
      this.alerta(`⚠️ No se puede devolver la factura. Han pasado ${diferenciaMinutos} minutos desde la venta. Necesitas ser administrador`);
      return;
    }

    if (usuario.rol !== "ADMIN" && vendedor !== usuario.nombre) {
      this.alerta(`⚠️ No se puede devolver la factura porque no eres el autor . Necesitas ser administrador`);
      return;
    }

    this.prompto(i, indexFactura);
    return;
  }

  prompto(i: number, indexFactura: number) {
    this.modalPrompt = true;
    this.indiceTabla = i;
    this.indexFactura = indexFactura;
    return;
  }

  cerrarPrompto(): void {
    this.modalPrompt = false;
    this.inputPrompt = '';
    this.indiceTabla = -1;
    this.indexFactura = -1;
    return;
  }

  devolucion(): void {

    this.facturasCliente[this.indexFactura].estaDevuelta = true;
    //verificar si la factura es a saldo para saldar al cliente
    if (this.facturasCliente[this.indexFactura].saldo > 0) {

      let clientes: Cliente[] = this.datosService.getArray('clientes') || [];
      let index = clientes.findIndex(c => c.identificacion === this.facturasCliente[this.indexFactura].cedula);

      if (clientes[index].valorDeuda < this.facturasCliente[this.indexFactura].saldo) {
        this.alerta(`El cliente ${clientes[index].nombre} tiene una deuda menor al saldo de la factura. se procedera a dejar la deuda del cliente en 0`);
          clientes[index].valorDeuda = 0;
      }else {
        clientes[index].valorDeuda -= this.facturasCliente[this.indexFactura].saldo;
      }
      this.datosService.setArray('clientes', clientes);
    }

    // devolver productos al inventario
    let productos: Producto[] = this.datosService.getArray('productos') || [];
    this.facturasCliente[this.indexFactura].productos.forEach(pf => {
      productos.forEach(p => {
        if (pf.codigo === p.codigo) {
          p.cantidadEncargo.push(pf.cantidad);
        }
      });
    });


    // devolver dinero segun metodo de pago
    if (this.facturasCliente[this.indexFactura].metodoPago === 'EFECTIVO') {
      let efectivoEnCaja: number = Number(this.datosService.getItem('efectivoEnCaja')) || 0;
      efectivoEnCaja -= this.facturasCliente[this.indexFactura].total;
      this.datosService.setItem('efectivoEnCaja', efectivoEnCaja);
      this.alerta(`Se ha retirado: ${this.facturasCliente[this.indexFactura].total} de la caja de efectivo`);
    } else if (this.facturasCliente[this.indexFactura].metodoPago === 'TRANSFERENCIA') {
      let transferenciaEnCaja: number = Number(this.datosService.getItem('transferenciaEnCaja')) || 0;
      transferenciaEnCaja -= this.facturasCliente[this.indexFactura].total;
      this.datosService.setItem('transferenciaEnCaja', transferenciaEnCaja);
      this.alerta(`Se ha retirado: ${this.facturasCliente[this.indexFactura].total} de la caja de transferencias`);
    } else if (this.facturasCliente[this.indexFactura].metodoPago === 'SALDO') {
      this.facturasCliente[this.indexFactura].saldo = 0;
      this.alerta('Recordatorio: Las devoluciones de facturas a saldo requieren revision, no se modifico la caja!')
    }

    // guardar cambios
    this.datosService.setArray('productos', productos);
    this.datosService.setArray('facturasC', this.facturasCliente);

    // registrar en historial
    const usuarioEnUso: Usuario = this.datosService.getItemTemp('usuarioActual');
    const fecha = new Date().toLocaleString();
    let historial: string = this.datosService.getItem('historial') || '';
    let contadorHistorial: number = Number(this.datosService.getItem('contadorHistorial')) || 1;
    historial = `${contadorHistorial}) El usuario: ${usuarioEnUso?.usuario || 'Sistema'} ha devuelto la factura N. ${this.facturasCliente[this.indexFactura].id} el ${fecha} motivo: ${this.inputPrompt}\n\n${historial}`;
    this.datosService.setItem('historial', historial);
    this.cerrarPrompto();
    // refrescar lista
    this.cargarFacturasCliente();
    contadorHistorial++;
    this.datosService.setItem('contadorHistorial', contadorHistorial)
    this.alerta(`✅ Factura N. ${this.facturasCliente[this.indexFactura].id} devuelta correctamente todos los productos asociados fueron devueltos`);
  }

  confirma(mensaje: string, ruta: string): void {
    this.modalConfirm = true;
    this.mensajeAlerta = mensaje;
    this.ruta = ruta;
    return
  }

  aceptar(): void {
    this.decision = true
    this.cerrarModalConfirma();
    return;
  }

  cerrarModalConfirma(): void {
    this.modalConfirm = false;
    this.decision = false;
    this.ruta = '';
    this.mensajeAlerta = '';
    return;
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