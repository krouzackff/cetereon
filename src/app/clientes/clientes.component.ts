import { Component } from '@angular/core';
import { Cliente } from '../models/cliente';
import { DatosService } from '../servicios/datos.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FacturaCliente } from '../models/factura-cliente';
import { Prodfacturacliente } from '../models/prodfacturacliente';
import { Usuario } from '../models/usuario';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './clientes.component.html',
  styleUrl: './clientes.component.css'
})
export class ClientesComponent {

  clientes: Cliente[] = [];
  productos: Prodfacturacliente[] = [];
  facturasCliente: FacturaCliente[] = [];

  saldo: number = 0;

  registrarAbono: boolean = true;
  registrarAbonoFact: boolean = false;

  modalMetodoPago: boolean = false;
  modalMetodoPagoFact: boolean = false;

  constructor(private datosService: DatosService) {
    this.clientes = this.datosService.getArray('clientes') || [];
    this.contarFacturasPendientes();
    this.contarDeuda();
    this.contarDeudores();
  }

  clientesDeudores: number = 0;
  valorDeuda: number = 0;
  facturasPendientes: number = 0;

  modalVerFacturas: boolean = false;
  modalCrearCliente: boolean = false;

  valorAPagar: string = '';
  inpNombreClienteNuevo: string = '';
  inpIdClienteNuevo: string = '';
  inpDireccionClienteNuevo: string = '';
  inpDescuentoClienteNuevo: string = "0";

  // Variable para la fila seleccionada
  filaSeleccionada: number = -1;
  filaSeleccionadaFactura: number = -1;
  valorFormateado: string = '';
  valorNumerico: number = 0;

  mensajeAlerta: string = '';
  modalAlerta: boolean = false;
  decision: boolean = false;
  modalConfirm: boolean = false;
  ruta: string = '';

  formatearMiles(event: any) {
    let valor = event.target.value;
    // Eliminar cualquier caracter que no sea número o punto
    let numeros = valor.replace(/[^0-9]/g, '');

    if (numeros === '') {
      this.valorFormateado = '';
      this.valorNumerico = 0;
      return;
    }

    // Convertir a número y formatear
    this.valorNumerico = parseInt(numeros, 10);
    this.valorFormateado = this.valorNumerico.toLocaleString('en-US');
  }

  // Método para seleccionar fila
  seleccionarFila(indice: number): void {
    this.filaSeleccionada = indice;
  }

  // Método para abrir modal modificar
  abrirModalModificar(indice: number) {
    console.log('Modificar cliente:', this.clientes[indice]);
    // Aquí tu lógica para abrir modal
  }

  verFacturas(cliente: Cliente) {
    console.log('Facturas:', cliente);
    this.saldo = cliente.valorDeuda;
    this.modalVerFacturas = true;
    this.datosService.getArray('')
    const facturas = this.datosService.getArray('facturasC');
    this.facturasCliente = facturas.filter(f => f.cedula === cliente.identificacion);
    this.facturasCliente = this.facturasCliente.reverse();
    return;
  }

  verDeudas(cliente: Cliente): void {
    console.log('Deudas:', cliente);
  }

  cargarMetricas(): void {
    this.contarDeudores();
    this.contarDeuda();
    this.contarFacturasPendientes();
  }

  contarDeudores(): void {
    this.clientesDeudores = this.clientes.filter(cliente => cliente.valorDeuda > 0).length;
  }

  contarDeuda(): void {
    this.valorDeuda = this.clientes.reduce((total, cliente) => total + cliente.valorDeuda, 0);
  }

  contarFacturasPendientes(): void {
    const facturas: FacturaCliente[] = this.datosService.getArray('facturasC') || [];
    this.facturasPendientes = facturas.filter(factura => factura.saldo > 0).length;
  }

  contarFacturasCliente(i: number): number {
    const facturas: FacturaCliente[] = this.datosService.getArray('facturasC') || [];
    const facturasCliente: FacturaCliente[] = facturas.filter(f => f.cedula === this.clientes[i].identificacion);
    return facturasCliente.filter(f => f.saldo > 0).length;
  }

  cerrarFactura(): void {
    this.facturasCliente = [];
    this.productos = [];
    this.modalVerFacturas = false;
    this.valorAPagar = '';
    this.filaSeleccionadaFactura = -1;
    return;
  }

  verProductos(factura: FacturaCliente, i: number): void {
    console.log(factura.productos)
    this.productos = factura.productos;
    this.seleccionarFactura(i);
    return;
  }

  saldarDeudaCompleta(): void {
    this.valorAPagar = String(this.saldo);
    this.registrarAbonoFact = false;
    this.registrarAbono = true;
    this.filaSeleccionadaFactura = -1;
    this.productos = [];
    return;
  }

  seleccionarFactura(i: number): void {
    if (this.filaSeleccionadaFactura === i) {
      this.desSeleccionarFactura();
      return
    }
    this.valorAPagar = String(this.facturasCliente[i].saldo);
    this.registrarAbono = false;
    this.registrarAbonoFact = true;
    this.filaSeleccionadaFactura = i;
    return
  }

  desSeleccionarFactura(): void {
    this.filaSeleccionadaFactura = -1;
    this.valorAPagar = '';
    this.registrarAbonoFact = false;
    this.registrarAbono = true;
    this.productos = [];
    return;
  }

  abonarFactura(metodoPago: string): void {
    if (isNaN(Number(this.valorAPagar))) {
      this.alerta(`El valor no es un numero`);
      return;
    }
    if (Number(this.valorAPagar) > this.facturasCliente[this.filaSeleccionadaFactura].saldo || this.clientes[this.filaSeleccionada].valorDeuda === 0) {
      this.alerta(`El valor a pagar es mayor que el de la factura`);
      return;
    }
    if (this.facturasCliente[this.filaSeleccionadaFactura].saldo <= 0) {
      this.alerta(`La factura con id: ${this.facturasCliente[this.filaSeleccionadaFactura].id} ya esta en paz y salvo`);
      return
    }
    let facturas: FacturaCliente[] = this.datosService.getArray('facturasC') || [];
    let indice: number = -1;
    indice = facturas.findIndex(f => this.facturasCliente[this.filaSeleccionadaFactura].id === f.id)
    if (!indice) {
      this.alerta(`No se encontro la factura a pagar`);
      return;
    }

    if (metodoPago === 'EFECTIVO') {
      let transferenciaSesion: number = Number(this.datosService.getItemTemp('transferenciaSesion'));
      let efectivoEnCaja: number = Number(this.datosService.getItem('efectivoEnCaja'));
      transferenciaSesion += Number(this.valorAPagar);
      efectivoEnCaja += Number(this.valorAPagar);
      this.datosService.setItemTemp('transferenciaSesion', transferenciaSesion);
      this.datosService.setItem('efectivoEnCaja', efectivoEnCaja);
    }

    if (metodoPago === 'TRANSFERENCIA') {
      let transferenciaSesion: number = Number(this.datosService.getItemTemp('transferenciaSesion'));
      let transferenciaEnCaja: number = Number(this.datosService.getItem('transferenciaEnCaja'));
      transferenciaEnCaja += Number(this.valorAPagar);
      transferenciaSesion += Number(this.valorAPagar);
      this.datosService.setItemTemp('transferenciaSesion', transferenciaSesion);
      this.datosService.setItem('transferenciaEnCaja', transferenciaEnCaja);
    }

    this.modalMetodoPagoFact = false;
    facturas[indice].saldo -= Number(this.valorAPagar);
    this.clientes[this.filaSeleccionada].valorDeuda -= Number(this.valorAPagar);
    this.datosService.setArray('clientes', this.clientes);
    this.saldo -= Number(this.valorAPagar);
    this.valorAPagar = '';
    this.datosService.setArray('facturasC', facturas);
    this.facturasCliente = facturas.filter(f => f.cedula === this.clientes[this.filaSeleccionada].identificacion);
    this.cargarMetricas()
    return
  }

  abonarSaldo(metodoPago: string): void {
    if (isNaN(Number(this.valorAPagar))) {
      this.alerta(`El valor no es un numero`);
      return;
    }

    if (Number(this.valorAPagar) > this.clientes[this.filaSeleccionada].valorDeuda || this.clientes[this.filaSeleccionada].valorDeuda === 0) {
      this.alerta('El valor a pagar es mayor al que debe');
      return;
    }
    let abono: number = Number(this.valorAPagar);
    this.clientes[this.filaSeleccionada].valorDeuda -= abono;
    this.datosService.setArray('clientes', this.clientes);
    this.saldo -= abono;

    if (metodoPago === 'EFECTIVO') {
      let efectivoSesion: number = Number(this.datosService.getItemTemp('efectivoSesion'));
      let efectivoEnCaja: number = Number(this.datosService.getItem('efectivoEnCaja'));
      efectivoEnCaja += abono;
      efectivoSesion += abono;
      this.datosService.setItemTemp('efectivoSesion', efectivoSesion);
      this.datosService.setItem('efectivoEnCaja', efectivoEnCaja);
    }

    if (metodoPago === 'TRANSFERENCIA') {
      let transferenciaSesion: number = Number(this.datosService.getItemTemp('transferenciaSesion'));
      let transferenciaEnCaja: number = Number(this.datosService.getItem('transferenciaEnCaja'));
      transferenciaEnCaja += abono;
      transferenciaSesion += abono;
      this.datosService.setItemTemp('transferenciaSesion', transferenciaSesion);
      this.datosService.setItem('transferenciaEnCaja', transferenciaEnCaja);
    }

    let facturas: FacturaCliente[] = this.datosService.getArray('facturasC');
    let i = 0
    while (i < facturas.length) {
      if (facturas[i].cedula === this.clientes[this.filaSeleccionada].identificacion && facturas[i].saldo > 0) {
        let guardian: number = facturas[i].saldo;
        facturas[i].saldo -= abono;
        if (abono < guardian) {
          this.valorAPagar = '';
        } else abono -= guardian;
        if (abono === 0) {
          this.datosService.setArray('facturasC', facturas);
          this.facturasCliente = facturas.filter(f => f.cedula === this.clientes[this.filaSeleccionada].identificacion);
          this.valorAPagar = '';
          this.modalMetodoPago = false;
          return;
        }
      }
      i++;
    }
    this.modalMetodoPago = false;
    this.datosService.setArray('facturasC', facturas);
    this.valorAPagar = '';
    this.facturasCliente = facturas.filter(f => f.cedula === this.clientes[this.filaSeleccionada].identificacion);
    return
  }

  crearCliente(): void {
    if (this.inpIdClienteNuevo.length < 5) {
      this.alerta('La identificacion del cliente es menor que 4');
      return;
    } else if (this.inpNombreClienteNuevo.length > 18 || this.inpNombreClienteNuevo.length < 4) {
      this.alerta('El nombre del cliente no esta entre 4 y 18 caracteres');
      return;
    } else if (this.inpIdClienteNuevo.length < 4) {
      this.alerta('La cedula del nuevo cliente es muy corta');
      return;
    }

    let clienteEncontrado: boolean = this.clientes.some(c => String(c.identificacion) === this.inpIdClienteNuevo);
    if (clienteEncontrado) {
      this.alerta('Ya hay alguien con esta cedula');
      return;
    }
    let descuento: number = this.inpDescuentoClienteNuevo.length === 0 ? 0 : parseInt(this.inpDescuentoClienteNuevo);
    if (descuento < 0) {
      this.alerta(`El descuento no puede ser negativo`);
      return
    }

    if (this.inpDireccionClienteNuevo.length > 30) {
      this.alerta(`La direccion no puede superar los 30 caracteres`);
      return;
    }

    let contadorClientes: number = Number(this.datosService.getItem('contadorClientes')) || 1;

    let nuevoCliente: Cliente = {
      id: contadorClientes,
      nombre: this.inpNombreClienteNuevo.toLocaleLowerCase(),
      identificacion: this.inpIdClienteNuevo,
      direccion: this.inpDireccionClienteNuevo,
      descuento: descuento,
      valorDeuda: 0
    }

    this.clientes.push(nuevoCliente);
    contadorClientes++;
    this.datosService.setItem('contadorClientes', contadorClientes);
    this.datosService.setItem('clientes', this.clientes);
    this.cerrarModalCrearCliente();
    return;
  }

  cerrarModalCrearCliente(): void {
    this.modalCrearCliente = false;
    this.inpDireccionClienteNuevo = '';
    this.inpDescuentoClienteNuevo = '0';
    this.inpIdClienteNuevo = '';
    this.inpNombreClienteNuevo = '';
    return;
  }

  verificarEliminarCliente() {
    const usuario: Usuario = this.datosService.getItemTemp('usuarioActual')
    if (usuario.rol !== 'ADMIN') {
      this.alerta('No cuentas con los permisos para eliminar un cliente');
      return
    }

    if (this.clientes[this.filaSeleccionada].valorDeuda > 0) {
      this.alerta(`El cliente ${this.clientes[this.filaSeleccionada].nombre} tiene una deuda pendiente`)
      return;
    }

    this.confirma(`Estas seguro que quieres eliminar a ${this.clientes[this.filaSeleccionada].nombre} de la lista de clientes`, 'eliminar cliente')

    return;
  }

  confirma(mensaje: string, ruta: string): void {
    this.modalConfirm = true;
    this.mensajeAlerta = mensaje;
    this.ruta = ruta;
    return
  }

  aceptar(): void {
    this.decision = true
    if (this.ruta === 'eliminar cliente') {
      this.eliminarCliente();
    }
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

  eliminarCliente(): void {
    if (this.decision) {
      const fecha = new Date().toLocaleString();

      let historial: string = this.datosService.getItem('historial') || '';
      let contadorHistorial: number = Number(this.datosService.getItem('contadorHistorial')) || 1;
      const usuarioActual: Usuario = this.datosService.getItemTemp('usuarioActual');
      historial = `${contadorHistorial}) El usuario: ${usuarioActual.usuario} ha eliminado a ${this.clientes[this.filaSeleccionada].nombre}  ${fecha}\n${historial}.`;
      this.datosService.setItem('historial', historial);
      contadorHistorial++;
      this.datosService.setItem('contadorHistorial', contadorHistorial)
      this.clientes.splice(this.filaSeleccionada, 1);
      this.datosService.setArray('clientes', this.clientes);
    }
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
