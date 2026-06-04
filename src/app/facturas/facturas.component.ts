import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FacturaCliente } from '../models/factura-cliente';
import { CommonModule } from '@angular/common';
import { DatosService } from '../servicios/datos.service';
import { FacturaProveedor } from '../models/factura-proveedor';
import { Prodfacturaproveedor } from '../models/prodfacturaproveedor';

@Component({
  selector: 'app-facturas',
  imports: [CommonModule, FormsModule],
  standalone: true,
  templateUrl: './facturas.component.html',
  styleUrls: ['./facturas.component.css']
})
export class FacturasComponent {
  

  
  opcionesMenu: string[] = ['Ventas', 'Encargos'];
  opcionSeleccionada: string = this.opcionesMenu[1]; 

  mostrarFacturasProveedor: boolean = false;
  mostrarFacturasVentas: boolean = true;
  facturasCliente: FacturaCliente[] = [];
  facturasProveedor: FacturaProveedor[] = [];
  prodFacturasPro: Prodfacturaproveedor[] = [];

  mostrarModalVerProductosEncargo: boolean = false;

  constructor(private datosService: DatosService){
    this.facturasProveedor = this.datosService.getArray('facturasP') || [];
  }

  cambiarOpcion(){
    if(this.opcionSeleccionada === this.opcionesMenu[0]){
      this.mostrarFacturasVentas = true;
      this.mostrarFacturasProveedor = false;
    }
    else {
      this.mostrarFacturasVentas = false;
      this.mostrarFacturasProveedor = true
    }
  }

  abrirModalVerFactura(indice: number){}

  abrirModalVerProductosEncargo(indice: number){
    this.mostrarModalVerProductosEncargo = true;
    this.prodFacturasPro = this.facturasProveedor[indice].productos;
    return
  }

  cerrarModalVerProductosEncargo(){
    this.mostrarModalVerProductosEncargo = false;
  }
}
