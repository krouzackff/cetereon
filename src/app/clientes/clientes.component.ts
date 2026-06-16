import { Component } from '@angular/core';
import { Cliente } from '../models/cliente';
import { DatosService } from '../servicios/datos.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FacturaCliente } from '../models/factura-cliente';
import { Prodfacturacliente } from '../models/prodfacturacliente';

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

  valorAPagar: string = '';

// Variable para la fila seleccionada
filaSeleccionada: number  = -1;
filaSeleccionadaFactura:number = -1;
valorFormateado: string = '';
valorNumerico: number = 0;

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
    seleccionarFila(indice: number):void {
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
    return;
  }

  verDeudas(cliente: Cliente):void {
    console.log('Deudas:', cliente);
  }

  cargarMetricas():void{
    this.contarDeudores();
    this.contarDeuda();
    this.contarFacturasPendientes();
  }

  contarDeudores(): void {
    this.clientesDeudores = this.clientes.filter(cliente => cliente.valorDeuda > 0).length;
  }

  contarDeuda(): void{
    this.valorDeuda = this.clientes.reduce((total, cliente) => total + cliente.valorDeuda, 0);
  }

  contarFacturasPendientes(): void{
    const facturas: FacturaCliente[] = this.datosService.getArray('facturasC') || [];
    this.facturasPendientes = facturas.filter(factura => factura.saldo > 0).length;
  }

  contarFacturasCliente(i: number): number{
    const facturas: FacturaCliente[] = this.datosService.getArray('facturasC') || [];
    const facturasCliente: FacturaCliente[] = facturas.filter(f => f.cedula === this.clientes[i].identificacion);
    return facturasCliente.filter(f => f.saldo > 0).length;
  }

  cerrarFactura(): void{
    this.facturasCliente = [];
    this.productos = [];
    this.modalVerFacturas = false;
    this.valorAPagar = '';
    this.filaSeleccionadaFactura = -1;
    return;
  }

  verProductos(factura: FacturaCliente, i: number):void{
    console.log(factura.productos)
    this.productos = factura.productos;
    this.seleccionarFactura(i);
    return;
  }

  saldarDeudaCompleta(): void{
    this.valorAPagar = String(this.saldo);
    this.registrarAbonoFact = false;
    this.registrarAbono = true;
    this.filaSeleccionadaFactura = -1;
    this.productos = [];
    return;
  }

  seleccionarFactura(i: number): void{
    if(this.filaSeleccionadaFactura === i){
      this.desSeleccionarFactura();
      return
    }
    this.valorAPagar = String(this.facturasCliente[i].saldo);
    this.registrarAbono = false;
    this.registrarAbonoFact = true;
    this.filaSeleccionadaFactura = i;
    return
  }

  desSeleccionarFactura(): void{
    this.filaSeleccionadaFactura = -1;
    this.valorAPagar = '';
    this.registrarAbonoFact = false;
    this.registrarAbono = true;
    this.productos = [];
    return;
  }

  abonarFactura(): void{
    if(isNaN(Number(this.valorAPagar))){
      alert(`El valor no es un numero`);
      return;
    }
    if(Number(this.valorAPagar) >  this.facturasCliente[this.filaSeleccionadaFactura].saldo){
      alert(`El valor a pagar es mayor que el de la factura`);
      return;
    }
    if(this.facturasCliente[this.filaSeleccionadaFactura].saldo <= 0){
      alert(`La factura con id: ${this.facturasCliente[this.filaSeleccionadaFactura].id} ya esta en paz y salvo`);
      return
    }
    let facturas: FacturaCliente[] = this.datosService.getArray('facturasC') || [];
    let indice: number = -1;
    indice = facturas.findIndex(f => this.facturasCliente[this.filaSeleccionadaFactura].id === f.id)
    if(indice){
      alert(`No se encontro la factura a pagar`); 
      return;
    }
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

  abonarSaldo(): void{
    if(isNaN(Number(this.valorAPagar))){
      alert(`El valor no es un numero`);
      return;
    }

    if(Number(this.valorAPagar) > this.clientes[this.filaSeleccionada].valorDeuda){
      alert('El valor a pagar es mayor al que debe');
      return;
    }
    let abono: number = Number(this.valorAPagar);
    this.clientes[this.filaSeleccionada].valorDeuda -= abono;
    this.datosService.setArray('clientes', this.clientes);
    this.saldo -= abono;

    let facturas: FacturaCliente[] = this.datosService.getArray('facturasC');
    let i = 0
    while(i < facturas.length){
      if(facturas[i].cedula === this.clientes[this.filaSeleccionada].identificacion && facturas[i].saldo > 0){
        let guardian: number = facturas[i].saldo;
        alert(`guardian ${guardian} saldo ${facturas[i].saldo} valor a pagar ${this.valorAPagar} valor a pagar menos guardian${abono-guardian} saldo menos valor a pagar ${facturas[i].saldo - abono}`)
        facturas[i].saldo -= abono;
        if(abono < guardian){
          this.valorAPagar = '';
        }else abono -= guardian;
        if(abono === 0 ){
          this.datosService.setArray('facturasC', facturas);
          this.facturasCliente = facturas.filter(f => f.cedula === this.clientes[this.filaSeleccionada].identificacion);
          this.valorAPagar = '';
          return;
        }
      }
      i++;
    }
    this.datosService.setArray('facturasC', facturas);
    this.valorAPagar = '';
    this.facturasCliente = facturas.filter(f => f.cedula === this.clientes[this.filaSeleccionada].identificacion);
    return
  }
}
