import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  HostListener,
  QueryList,
  ViewChildren
} from '@angular/core';
import { FormsModule } from '@angular/forms'; // Importa FormsModule
import { Cliente } from '../models/cliente';
import { FacturaCliente } from '../models/factura-cliente';
import { Prodfacturacliente } from '../models/prodfacturacliente';
import { Producto } from '../models/producto';
import { DatosService } from '../servicios/datos.service';

@Component({
  selector: 'app-vender',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './vender.component.html',
  styleUrls: ['./vender.component.css']
})
export class VenderComponent {

  nombreProducto: string = '';
  cantidadProductoV: string = '';
  cliente: string = '';
  clienteObj: Cliente = {
    descuento: 0,
    direccion: '',
    id: 0,
    identificacion: '0',
    nombre: '',
    valorDeuda: 0
  }
  inpPrecioPub: string = '';

  sugerencias: Producto[] = [];
  indiceActivo: number = 0;
  hacerScroll = false;
  sugerenciasCliente: Cliente[] = [];

  //manejadores de siguentes inputs, experiencia de usuario
  focoEnProductos: boolean = false;
  focoEnCantidadProducto: boolean = false;
  focoEnCliente: boolean = false;

  // Modal
  inpNombreClienteNuevo: string = '';
  inpIdClienteNuevo: string = '';
  inpDireccionClienteNuevo: string = '';
  inpDescuentoClienteNuevo: string = "0";

  valorFinalPago: number = 0;

  mostrarModal: boolean = false;
  modalMetodoPago: boolean = false;

  productosFacturaCliente: Prodfacturacliente[] = [];
  inpValorFactura: number = 0;

  mensajeAlerta: string = '';
  modalAlerta: boolean = false;

  @ViewChildren('sugerenciaItem') elementosSugerencia!: QueryList<ElementRef>;

  constructor(private datosService: DatosService) {
  }

  buscarSugerencias() {
    const texto = this.nombreProducto.toLowerCase().trim();

    if (texto.length === 0) {
      this.sugerencias = [];
      return;
    }

    const productos = this.datosService.getArray('productos');
    this.sugerencias = productos.filter(p =>
      p.nombre.toLowerCase().includes(texto)
    );

    this.indiceActivo = 0;
    this.hacerScroll = true;
  }

  buscarSugerenciasCliente() {
    const texto = this.cliente.toLowerCase().trim();

    if (texto.length === 0) {
      this.sugerenciasCliente = [];
      return;
    }
    if (!isNaN(Number(texto))) {
      const clientes = this.datosService.getArray('clientes');
      this.sugerenciasCliente = clientes.filter(p =>
        p.identificacion.toLowerCase().includes(texto)
      );

      this.indiceActivo = 0;
      this.hacerScroll = true;
      return;
    }

    const clientes = this.datosService.getArray('clientes');
    this.sugerenciasCliente = clientes.filter(p =>
      p.nombre.toLowerCase().includes(texto)
    );

    this.indiceActivo = 0;
    this.hacerScroll = true;
  }

  ngAfterViewChecked(): void {
    if (this.hacerScroll && this.elementosSugerencia.length > 0) {
      const elemento = this.elementosSugerencia.get(this.indiceActivo);
      if (elemento) {
        elemento.nativeElement.scrollIntoView({ block: 'nearest' });
      }
      this.hacerScroll = false;
    }
  }

  //este bloque nos sirve unicamente para rellenar los datos cuando el usuario selecciona el producto
  seleccionarProducto(producto: Producto) {
    this.nombreProducto = producto.nombre;
    this.sugerencias = [];
    this.indiceActivo = 0;
    this.inpPrecioPub = String(producto.precioAlPublico);
  }

  seleccionarCliente(client: Cliente) {
    this.clienteObj = client;
    this.cliente = client.nombre + " " + client.identificacion;
    this.sugerencias = [];
    this.indiceActivo = 0;
    this.focoEnCliente = false;
  }
  @HostListener('document:keydown', ['$event'])
  manejarTeclas(event: KeyboardEvent) {
    // Manejar teclas para productos (solo si el foco está en productos)
    if (this.focoEnProductos && this.sugerencias.length >= 0) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        this.indiceActivo = (this.indiceActivo + 1) % this.sugerencias.length;
        this.hacerScroll = true;
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault();
        this.indiceActivo = (this.indiceActivo - 1 + this.sugerencias.length) % this.sugerencias.length;
        this.hacerScroll = true;
      }

      if (event.key === 'Enter') {
        event.preventDefault();
        const sugerenciaSeleccionada = this.sugerencias[this.indiceActivo];
        if (sugerenciaSeleccionada) {
          this.seleccionarProducto(sugerenciaSeleccionada);
          //ahora haremos focus en inputCantidad
          const inputCantidad = document.getElementById('inputCantidad') as HTMLInputElement;
          inputCantidad.focus();
          this.focoEnProductos = false;
        }
      }
    }
  }

  siguienteInput() {
    if (this.focoEnCantidadProducto) {
      const inputCantidad = document.getElementById('inputCantidad') as HTMLInputElement;
      inputCantidad.focus();
    }

    if (this.focoEnProductos) {
      const inputPrecio = document.getElementById('inputPrecioProducto') as HTMLInputElement;
      inputPrecio.focus();
    }
  }

  abrirModal() {
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mostrarModal = false;
  }

  crearCliente() {
    if (!this.inpNombreClienteNuevo || !this.inpIdClienteNuevo) {
      this.alerta('Por favor, completa todos los campos del cliente.');
      return;
    }

    if (this.inpNombreClienteNuevo.length > 18 || this.inpNombreClienteNuevo.length < 4) {
      this.alerta('El nombre no esta entre 18 y 4 caracteres');
      return;
    }

    const clientes: Cliente[] = this.datosService.getArray('clientes') || [];
    let clienteEncontrado: boolean = clientes.some(c => String(c.identificacion) === this.inpIdClienteNuevo);
    if (clienteEncontrado) {
      this.alerta('Ya hay otro cliente con esta cedula');
      return;
    }

    let descuento: number = this.inpDescuentoClienteNuevo.length === 0 ? 0 : parseInt(this.inpDescuentoClienteNuevo);
    if (descuento < 0) {
      this.alerta(`El descuento no puede ser negativo`);
      return
    }

    if (this.inpDireccionClienteNuevo.length > 25) {
      this.alerta(`La direccion no puede superar los 25 caracteres`);
      return;
    }

    let contadorClientes: number = Number(this.datosService.getItem('contadorClientes')) || 1;
    const nuevoCliente: Cliente = {
      id: contadorClientes,
      nombre: this.inpNombreClienteNuevo.toLocaleLowerCase(),
      identificacion: this.inpIdClienteNuevo,
      direccion: this.inpDireccionClienteNuevo,
      descuento: descuento,
      valorDeuda: 0
    };
    contadorClientes += 1;
    this.datosService.setItem('contadorClientes', contadorClientes)

    clientes.push(nuevoCliente);
    this.datosService.setArray('clientes', clientes);

    this.cerrarModal()
    this.inpNombreClienteNuevo = '';
    this.inpIdClienteNuevo = '';
    return;
  }

  @HostListener('document:click', ['$event']) onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;

    // Si el click NO fue en un input ni en la lista de sugerencias
    if (!target.closest('.inputs') && !target.closest('.lista-sugerencias')) {
      this.focoEnProductos = false;
      this.focoEnCliente = false;
    }
  }

  agregarProducto() {
    if (!Number.isInteger(Number(this.cantidadProductoV))) {
      this.alerta('La cantidad debe ser un numero entero');
      return;
    }

    if (Number(this.cantidadProductoV) <= 0) {
      this.alerta('la cantidad debe ser mayor a 0');
      return;
    }
    if (!this.nombreProducto || !this.cantidadProductoV) {
      this.alerta('Por favor, completa todos los campos antes de agregar el producto.');
      return;
    }

    const productos: Producto[] = this.datosService.getArray('productos');
    const productoEncontrado: Producto | undefined = productos.find(p => p.nombre === this.nombreProducto);

    if (!productoEncontrado) {
      this.alerta('Este producto no esta registrado en el sistema, verifica su nombre o codigo')
      return;
    }
    const existencia = this.existenciaProducto(productoEncontrado)
    if (existencia < Number(this.cantidadProductoV)) {
      this.alerta(`La cantidad que solicita el cliente no se tiene en existencia solo hay ${existencia} en existencia.`);
      return
    }

    if (this.productoEnFactura()) {
      this.inpValorFactura += (Number(this.inpPrecioPub) * Number(this.cantidadProductoV));
      this.limpiezaAlAgregar();
      return;
    }

    const nuevoProducto: Prodfacturacliente = {
      nombre: this.nombreProducto,
      codigo: productoEncontrado.codigo,
      cantidad: Number(this.cantidadProductoV),
      precioEncargo: 0,
      precioVenta: Number(this.inpPrecioPub)
    };

    this.limpiezaAlAgregar();

    this.inpValorFactura += (nuevoProducto.precioVenta * nuevoProducto.cantidad);
    this.inpValorFactura.toLocaleString('es-CO');
    this.productosFacturaCliente.push(nuevoProducto);
    return;

  }

  limpiarClienteObj(): void{
    this.clienteObj = {
        descuento: 0,
        id: 0,
        direccion: '',
        identificacion: '0',
        nombre: '',
        valorDeuda: 0
      }
    return;
  }

  finalizarVenta(metodoPago: string) {
    if (this.productosFacturaCliente.length === 0) {
      this.alerta('No hay productos en la venta');
      return;
    }

    const clientes: Cliente[] = this.datosService.getArray('clientes') || [];
    let indiceCliente: number = -1;

    if (clientes.length === 0) {
      this.limpiarClienteObj();
    }

    if (this.cliente.length > 0) {

      indiceCliente = clientes.findIndex(c => c.identificacion === this.clienteObj.identificacion);
      let texto: string = this.clienteObj.nombre + " " + this.clienteObj.identificacion;

      if (indiceCliente === -1 || texto !== this.cliente) {
        let clienteHTML = document.querySelector('#inputCliente') as HTMLInputElement;
        this.cliente = '';
        clienteHTML.focus();
        this.alerta(`No se encontro al cliente ${this.cliente}`)
        this.cliente = '';
        this.limpiarClienteObj();
        this.modalMetodoPago = false;
        return;
      }
    }

    if (metodoPago === 'SALDO' && indiceCliente === -1) {
      this.alerta('Elige un cliente para anexarle la factura');
      this.modalMetodoPago = false;
      return;
    }

    const facturasC = this.datosService.getArray('facturasC');
    let contadorFacturaC: number = Number(this.datosService.getItem('contadorFacturaC')) || 1;
    const nuevaFacturaCliente: FacturaCliente = {
      id: contadorFacturaC,
      cedula: indiceCliente === -1 ? '0' : clientes[indiceCliente].identificacion,
      nombreCliente: indiceCliente !== -1 ? clientes[indiceCliente].nombre : 'Desconocido',
      fecha: new Date(),
      cantidadTotal: this.productosFacturaCliente.length,
      total: this.inpValorFactura * (1 - this.clienteObj.descuento / 100),
      productos: this.productosFacturaCliente,
      vendedor: this.datosService.getItemTemp('usuarioActual').nombre,
      metodoPago: metodoPago,
      estaDevuelta: false,
      saldo: 0
    }

    contadorFacturaC += 1;
    this.datosService.setItem('contadorFacturaC', contadorFacturaC);


    if (metodoPago === 'SALDO') {
      clientes[indiceCliente].valorDeuda += nuevaFacturaCliente.total;
      this.datosService.setArray('clientes', clientes);
      nuevaFacturaCliente.saldo = this.valorFinalPago;
    }

    if (metodoPago === 'EFECTIVO') {
      let efectivo: number = Number(this.datosService.getItemTemp('efectivoSesion')) || 0;
      efectivo += nuevaFacturaCliente.total;
      this.datosService.setItemTemp('efectivoSesion', efectivo);
      let efectivoEnCaja: number = this.datosService.getItem('efectivoEnCaja') || 0;
      efectivoEnCaja += this.valorFinalPago;
      this.datosService.setItem('efectivoEnCaja', efectivoEnCaja);
    }

    if (metodoPago === 'TRANSFERENCIA') {
      let transferencia: number = Number(this.datosService.getItemTemp('transferenciaSesion')) || 0;
      transferencia += nuevaFacturaCliente.total;
      this.datosService.setItemTemp('transferenciaSesion', transferencia);
      let transferenciaEnCaja: number = this.datosService.getItem('transferenciaEnCaja') || 0;
      transferenciaEnCaja += this.valorFinalPago;
      this.datosService.setItem('transferenciaEnCaja', transferenciaEnCaja);
    }

    this.imprimirFactura(nuevaFacturaCliente);
    let ventasEnSesion: FacturaCliente[] = this.datosService.getArrayTemp('ventasEnSesion') || [];
    ventasEnSesion.push(nuevaFacturaCliente);
    this.datosService.setArrayTemp('ventasEnSesion', ventasEnSesion);

    const nuevaFacturaClienteFormalizada: FacturaCliente = this.formalizarFactura(nuevaFacturaCliente)

    facturasC.push(nuevaFacturaClienteFormalizada);
    this.datosService.setArray('facturasC', facturasC);
    this.limpiarFormularioPrincipal();
    this.modalMetodoPago = false;
    return;
  }

  limpiarFormularioPrincipal() {
    this.productosFacturaCliente = [];
    this.cliente = ''
    this.nombreProducto = '';
    this.inpPrecioPub = '';
    this.cantidadProductoV = '';
    this.inpValorFactura = 0;
  }

  existenciaProducto(producto: Producto): number {
    let existencia: number = 0;
    producto.cantidadEncargo.forEach(element => {
      existencia += element;
    });
    return existencia;
  }

  imprimirFactura(factura: FacturaCliente): void { }

  formalizarFactura(factura: FacturaCliente): FacturaCliente {
    let productos: Producto[] = this.datosService.getArray('productos');
    let productosFactura: Prodfacturacliente[] = factura.productos;
    let i = 0;
    while (i < productosFactura.length) {
      let indProducto: number = productos.findIndex((prod: Producto) => prod.codigo === productosFactura[i].codigo);
      if (indProducto !== -1) {
        if (productos[indProducto].cantidadEncargo[0] >= productosFactura[i].cantidad) {
          productos[indProducto].cantidadEncargo[0] -= productosFactura[i].cantidad;
          productosFactura[i].precioEncargo = productos[indProducto].precioEncargo[0];
          productosFactura[i].precioVenta = productosFactura[i].precioVenta * (1 - (this.clienteObj.descuento / 100));
          this.datosService.setArray('productos', productos);
          i++;
          if (productos[indProducto].cantidadEncargo[0] === 0) {
            productos[indProducto].cantidadEncargo.shift();
            productos[indProducto].precioEncargo.shift();
            this.datosService.setArray('productos', productos);
          }
        } else if (productos[indProducto].cantidadEncargo[0] < productosFactura[i].cantidad) {
          let nuevoPF: Prodfacturacliente = {
            codigo: productosFactura[i].codigo,
            nombre: productosFactura[i].nombre,
            precioVenta: productosFactura[i].precioVenta,
            precioEncargo: productosFactura[i].precioEncargo,
            cantidad: productosFactura[i].cantidad - productos[indProducto].cantidadEncargo[0]
          }

          productosFactura[i].cantidad = productos[indProducto].cantidadEncargo[0];
          productosFactura[i].precioEncargo = Number(productos[indProducto].precioEncargo[0]);
          productosFactura[i].precioVenta = productosFactura[i].precioVenta * (1 - (this.clienteObj.descuento / 100));
          productos[indProducto].cantidadEncargo.shift();
          productos[indProducto].precioEncargo.shift();
          factura.productos.push(nuevoPF);
          this.datosService.setArray('productos', productos);
          i++;
        } else this.alerta('error no se encontro el producto al formalizar')
      }
    }

    return factura;
  }

  productoEnFactura(): boolean {
    const index = this.productosFacturaCliente.findIndex(pf => pf.nombre === this.nombreProducto);

    if (index !== -1) {
      this.productosFacturaCliente[index].cantidad += Number(this.cantidadProductoV);
      return true;
    }

    return false;
  }

  limpiezaAlAgregar(): void {
    this.nombreProducto = '';
    this.cantidadProductoV = '';
    this.inpPrecioPub = '';
    const inputProducto = document.getElementById('inputNombreProducto') as HTMLInputElement;
    this.focoEnProductos = true;
    inputProducto.focus();
    return;
  }

  abrirModalMetodoPago(): void {
    this.valorFinalPago = this.inpValorFactura * (1 - (this.clienteObj.descuento / 100));
    this.modalMetodoPago = true;
    return;
  }

  cambiarCliente(): void {
    console.log(`${this.sugerenciasCliente}`);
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