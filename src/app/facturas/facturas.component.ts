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

@Component({
  selector: 'app-facturas',
  imports: [CommonModule, FormsModule],
  standalone: true,
  templateUrl: './facturas.component.html',
  styleUrls: ['./facturas.component.css']
})
export class FacturasComponent implements OnInit{
  

  ngOnInit(){
    this.facturasCliente = this.datosService.getArray('facturasC') || [];
    this.facturasCliente.reverse();
  }
  opcionesMenu: string[] = ['Ventas', 'Encargos'];
  opcionSeleccionada: string = this.opcionesMenu[0]; 

  mostrarFacturasProveedor: boolean = false;
  mostrarFacturasVentas: boolean = true;
  modalProductosVentas: boolean = false;

  facturasCliente: FacturaCliente[] = [];
  facturasProveedor: FacturaProveedor[] = [];

  prodFacturasPro: Prodfacturaproveedor[] = [];
  prodFacturasVentas: Prodfacturacliente[] = [];

  modalProductosEncargo: boolean = false;

  constructor(private datosService: DatosService){
  }

  cambiarOpcion(){
    if(this.opcionSeleccionada === this.opcionesMenu[0]){
      this.mostrarFacturasVentas = true;
      this.facturasCliente = this.datosService.getArray('facturasC') || [];
      this.facturasCliente.reverse();
      this.mostrarFacturasProveedor = false;
      return;
    }
    else {
      this.mostrarFacturasVentas = false;
      this.facturasProveedor = this.datosService.getArray('facturasP') || [];
      this.mostrarFacturasProveedor = true;
      this.facturasProveedor.reverse();
      return;
    }
  }


  abrirModalProductosEncargo(indice: number){
    this.modalProductosEncargo = true;
    this.prodFacturasPro = this.facturasProveedor[indice].productos;
    return
  }

  cerrarModalProductosEncargo(){
    this.modalProductosEncargo = false;
    this.prodFacturasPro = [];
    return
  }

  abrirModalProductosVentas(indice: number){
    this.modalProductosVentas = true;
    this.prodFacturasVentas = this.facturasCliente[indice].productos;
    return
  }

  cerrarModalProductosVentas(){
    this.modalProductosVentas = false;
    this.prodFacturasPro = [];
    return
  }

  devolucion(i: number): void{
    if(this.facturasCliente[i].estaDevuelta === true){
      alert(`Esta factura ya se devolvio`);
      return;
    }
    this.facturasCliente[i].estaDevuelta = true;
    let productos: Producto[] = this.datosService.getArray('productos') || [];
    this.facturasCliente[i].productos.forEach(pf => {
      productos.forEach(p => {
        if((pf.codigo) === p.codigo){
          p.cantidadEncargo.push(pf.cantidad);
        }
      });
    });
    if(this.facturasCliente[i].metodoPago === 'EFECTIVO'){
      let dineroEnCaja: number = this.datosService.getItem('dineroEnCaja') || 0;
      dineroEnCaja -= this.facturasCliente[i].total;
      this.datosService.setItem('dineroEnCaja', dineroEnCaja);
    }else if(this.facturasCliente[i].metodoPago === 'TRANSFERENCIA'){
      let dineroEnTransferencia: number = this.datosService.getItem('dineroEnTransferencia') || 0;
      dineroEnTransferencia -= this.facturasCliente[i].total;
      this.datosService.setItem('dineroEnTransferencia', dineroEnTransferencia);
    }else{
      this.facturasCliente[i].saldo = 0; 
    }

    this.datosService.setArray('productos', productos);
    this.datosService.setArray('facturasC', this.facturasCliente);
    let razon: string = prompt('Motivo de la devolucion') || '';
    let usuarioEnUso: Usuario = this.datosService.getItemTemp('usuarioActual') || null;
    let historial: string = this.datosService.getItem('historial');
    const fecha = new Date().toLocaleString();
    historial = `El usuario: ${usuarioEnUso.usuario} ha devuelto la factura N. ${this.facturasCliente[i].id} el ${fecha} motivo: ${razon} \n\n${historial}`;
    this.datosService.setItem('historial', historial);
    alert(`✅ La factura N. ${this.facturasCliente[i].id} ha sido devuelta correctamente el dinero fue retirado de la caja y los productos fueron devueltos al inventario`);
    return;

  }
}
