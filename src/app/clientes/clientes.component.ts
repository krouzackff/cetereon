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
  facturas: FacturaCliente[] = [];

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

  valorAPagar: number = 0;

// Variable para la fila seleccionada
    filaSeleccionada: number | null = null;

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
    this.modalVerFacturas = true;
    this.datosService.getArray('')
    this.facturas = this.datosService.getArray('facturasC');
    this.facturasCliente = this.facturas.filter(f => f.cedula === cliente.identificacion);
    return;
  }

  verDeudas(cliente: Cliente):void {
    console.log('Deudas:', cliente);
  }

  contarDeudores(): void {
    this.clientesDeudores = this.clientes.filter(cliente => cliente.valorDeuda > 0).length;
  }

  contarDeuda(): void{
    this.valorDeuda = this.clientes.reduce((total, cliente) => total + cliente.valorDeuda, 0);
  }

  contarFacturasPendientes(): void{
    const facturas: FacturaCliente[] = this.datosService.getArray('facturasC') || [];
    this.facturasPendientes = facturas.filter(factura => !factura.pagada).length;
  }

  contarFacturasCliente(i: number): number{
    const facturas: FacturaCliente[] = this.datosService.getArray('facturasC') || [];
    const facturasCliente: FacturaCliente[] = facturas.filter(f => f.cedula === this.clientes[i].identificacion);
    return facturasCliente.filter(f => f.pagada === false).length;
  }

  cerrarFactura(): void{
    this.facturasCliente = [];
    this.productos = [];
    this.modalVerFacturas = false;
    return;
  }

  verProductos(factura: FacturaCliente):void{
    this.productos = factura.productos;
    return;
  }
}
