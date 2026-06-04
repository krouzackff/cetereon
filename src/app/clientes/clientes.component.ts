import { Component } from '@angular/core';
import { Cliente } from '../models/cliente';
import { DatosService } from '../servicios/datos.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FacturaCliente } from '../models/factura-cliente';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './clientes.component.html',
  styleUrl: './clientes.component.css'
})
export class ClientesComponent {

  clientes: Cliente[] = [];

  constructor(private datosService: DatosService) {
    this.clientes = this.datosService.getArray('clientes') || [];
  }

  clientesDeudores: number = this.contarDeudores();
  valorDeuda: number = this.contarDeuda();
  facturasPendientes: number = this.contarFacturasPendientes();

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
  }

  verDeudas(cliente: Cliente):void {
    console.log('Deudas:', cliente);
  }

  contarDeudores(): number {
    return this.clientes.filter(cliente => cliente.valorDeuda > 0).length;
  }

  contarDeuda(): number{
    return this.clientes.reduce((total, cliente) => total + cliente.valorDeuda, 0);
  }

  contarFacturasPendientes(): number{
    const facturas: FacturaCliente[] = this.datosService.getArray('facturasC') || [];
    return facturas.filter(factura => !factura.pagada).length;
  }
}
