import {
  Component,
  ViewChildren,
  QueryList,
  ElementRef,
  HostListener,
  AfterViewChecked,
  input
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Producto } from '../models/producto';
import { Prodfacturaproveedor } from '../models/prodfacturaproveedor';
import { DatosService } from '../servicios/datos.service';
import { Proveedor } from '../models/proveedor';
import { FacturaProveedor } from '../models/factura-proveedor';
import { Usuario } from '../models/usuario';

@Component({
  selector: 'app-proveer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './proveer.component.html',
  styleUrls: ['./proveer.component.css']
})
export class ProveerComponent implements AfterViewChecked {

  proveedores: Proveedor[] = [];
  constructor(private datosService: DatosService) {
  }

  private cargarProveedores(): void{
    this.proveedores = this.datosService.getArray('proveedores');
  }

  private guardarProveedores(): void{
    this.datosService.setArray('proveedores', this.proveedores)
  }

  @ViewChildren('sugerenciaItem') elementosSugerencia!: QueryList<ElementRef>;
  productosFacturaProveedor: Prodfacturaproveedor[] = [];
  sugerencias: Producto[] = [];
  indiceActivo: number = 0;
  hacerScroll = false;

  

  focoEnProductos: boolean = false;
  focoEnProveedores: boolean = false;
  focoEnPrecioProducto: boolean = false;
  focoEnCantidadProducto: boolean = false;

  nombreProducto: string = '';
  cantidadProducto: string = '';
  inputProveedor: string = '';
  precioProducto: string = '';

  nombreProductoNuevo: string = '';
  codigoProductoNuevo: string = '';
  precioAlPublicoProductoNuevo: string = '';
  inputStockMin: string ='';
  

  //modalProveedor
  nombreProveedorNuevo: string = '';
  nitProveedorNuevo: string = '';
  telefonoProveedorNuevo: string = '';
  correoProveedorNuevo: string = '';

  nombreProveedorEditable: string = '';
  nitProveedorEditable: string = '';
  telefonoProveedorEditable: string = '';
  correoProveedorEditable: string = '';

    
  //proveedor
  sugerenciasProveedores: Proveedor[] = [];
  indiceActivoProveedor: number = 0;

  mostrarModal: boolean = false;
  modalProveedor:boolean = false;
  modalCrearProveedor:boolean = false;
  hacerScrollProveedor = false;
  modalEliminarProveedor: boolean = false;
  modalEditarProveedor: boolean = false;

  filaSeleccionada: number = -1;

  mensajeAlerta: string = ''
  modalAlerta: boolean = false;

  total: number = 0
  
  abrirModal() {
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mostrarModal = false;
  }

  //esto funcion para guardar un producto nuevo desde el modal
  guardarProductoDesdeModal() {
    if(this.nombreProductoNuevo.length > 20){
      this.alerta('El nombre del producto debe ser menor de 21 caracteres')
    }

    if (!this.nombreProductoNuevo || !this.codigoProductoNuevo) {
      this.alerta('Por favor, completa todos los campos del producto.');
      return;
    }
    try {
      if (isNaN(Number(this.codigoProductoNuevo)) || isNaN(Number(this.precioAlPublicoProductoNuevo))) {
      this.alerta('El código y el precio deben ser números válidos.');
      return;
    }
    } catch (error) {
      this.alerta('Error al procesar los datos del producto. Asegúrate de que el código y el precio sean números válidos.');
      return;
    }
    const productos = this.datosService.getArray('productos');
    const yaExisteProd = productos.some(p =>  p.nombre === this.nombreProductoNuevo || p.codigo === this.codigoProductoNuevo);
    if(yaExisteProd){
      this.alerta('El Nombre o el nit del producto nuevo ya se encuentra registrado en el sistema');
    }
    let contadorProductos: number = Number(this.datosService.getItem('contadorProductos')) || 1;

    const nuevoProducto: Producto = {
      id: contadorProductos,
      nombre: this.nombreProductoNuevo,
      codigo: this.codigoProductoNuevo,
      precioAlPublico: Number(this.precioAlPublicoProductoNuevo),
      proveedor: '',
      stockMin: Number(this.inputStockMin) || 0,
      precioEncargo: [],
      cantidadEncargo: []
    }; 
    contadorProductos++;
    this.datosService.setItem('contadorProductos', contadorProductos);
    
    productos.push(nuevoProducto);
    this.datosService.setArray('productos', productos);

    this.nombreProductoNuevo = '';
    this.codigoProductoNuevo = '';
    this.precioAlPublicoProductoNuevo = '';
    this.inputStockMin = '';
  }

  buscarSugerencias() {
    const texto = this.nombreProducto.toLowerCase().trim();

    if (texto.length === 0) {
      this.sugerencias = [];
      return;
    }

    if(!isNaN(Number(texto))){
      const productos = this.datosService.getArray('productos');
      this.sugerencias = productos.filter(p =>
        p.codigo.toLowerCase().includes(texto)
      );

      this.indiceActivo = 0;
      this.hacerScroll = true;
      return;
    }

    const productos = this.datosService.getArray('productos');
    this.sugerencias = productos.filter(p =>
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
        //ahora haremos focus en precioProducto
        const inputPrecio = document.getElementById('inputPrecioProducto') as HTMLInputElement;
        inputPrecio.focus();
      }
    }
  }

  // Manejar teclas para proveedores (solo si el foco está en proveedores)
  if (this.focoEnProveedores && this.sugerenciasProveedores.length >= 0) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.indiceActivoProveedor = (this.indiceActivoProveedor + 1) % this.sugerenciasProveedores.length;
      this.hacerScrollProveedor = true;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.indiceActivoProveedor = (this.indiceActivoProveedor - 1 + this.sugerenciasProveedores.length) % this.sugerenciasProveedores.length;
      this.hacerScrollProveedor = true;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      const seleccion = this.sugerenciasProveedores[this.indiceActivoProveedor];
      if (seleccion) this.seleccionarProveedor(seleccion);
      
    }
  }
}

  buscarSugerenciasProveedor() {
    this.cargarProveedores()
    this.focoEnProveedores = true;
    const texto = this.inputProveedor.toLowerCase().trim();
    if (texto.length === 0) {
      this.sugerenciasProveedores = [];
      return;
    }

    this.sugerenciasProveedores = this.proveedores.filter(p =>
      p.nombre.toLowerCase().includes(texto)
    );

    this.indiceActivoProveedor = 0;
    this.hacerScrollProveedor = true;
    const inputProveedor = document.getElementById('inputProveedor') as HTMLInputElement;
    inputProveedor.style.color = '#313030'; // Cambia el color del texto al buscar
    inputProveedor.style.backgroundColor = '#9b9b9b'; // Cambia el color de fondo al buscar
  }

  seleccionarProveedor(proveedor: Proveedor) {
    if ((proveedor as any).especial) {
      this.abrirModalCrearProveedor();
      return;
    }

    this.inputProveedor = proveedor.nombre;
    this.sugerenciasProveedores = [];
    this.indiceActivoProveedor = 0;
  }


  seleccionarProducto(producto: Producto) {
    this.nombreProducto = producto.nombre;
    this.sugerencias = [];
    this.indiceActivo = 0;
  }

  agregarProductoAFacturaProveedor() {
    if(!Number.isInteger(Number(this.cantidadProducto))){
      this.alerta('El stock debe ser un numero entero');
      return;
    }

    if(Number(this.cantidadProducto) <= 0){
      this.alerta('la cantidad debe ser mayor a 0');
      return;
    }
    if (!this.nombreProducto || !this.cantidadProducto || !this.precioProducto) {
      this.alerta('Por favor, completa todos los campos antes de agregar el producto.');
      return;
    }

    const productos = this.datosService.getArray('productos');
    const productoEncontrado = productos.find(p => p.nombre === this.nombreProducto);

    if (productoEncontrado) {
        const nuevoProducto: Prodfacturaproveedor = {
          nombre: this.nombreProducto,
          precioTotal: Number(this.precioProducto),
          cantidad: Number(this.cantidadProducto),
          precioUnitario: Number((Number(this.precioProducto) / Number(this.cantidadProducto)).toFixed(3)),
          codigo: 0
        };

        this.productosFacturaProveedor.push(nuevoProducto);
        this.nombreProducto = '';
        this.cantidadProducto = '';
        this.precioProducto = '';

        const inputProducto = document.getElementById('inputNombreProducto') as HTMLInputElement;
        this.focoEnProductos = true;
        inputProducto.focus();
        this.calcularTotal();
        return;
    } else {
        if (confirm('El producto no existe o no se digito la referencia correcta. ¿Desea crearlo?')) {
          this.abrirModal();
          this.nombreProductoNuevo = this.nombreProducto;
          return;
        }
    }
  }

  abrirModalCrearProveedor() {
    this.modalCrearProveedor = true;
  }
  cerrarModalCrearProveedor() {
    this.modalCrearProveedor = false;
    this.focoEnProveedores = true;
    return;
  }


  abrirModalProveedor(){
    this.cargarProveedores();
    this.modalProveedor = true;
    return;
  }
  cerrarModalProveedor(){
    this.modalProveedor = false;
    this.guardarProveedores();
    return;
  }
  

  guardarProveedorDesdeModal() {
    if (!this.nombreProveedorNuevo) {
      this.alerta('Por favor, completa todos los campos del proveedor.');
      return;
    }
    try {
      if (isNaN(Number(this.nitProveedorNuevo)) || isNaN(Number(this.telefonoProveedorNuevo))) {
      this.alerta('El NIT y el teléfono deben ser números válidos.');
      return;
    }
    } catch (error) {
      this.alerta('Error al procesar los datos del proveedor. Asegúrate de que el NIT y el teléfono sean números válidos.');
      return;
    }

    this.cargarProveedores;

    let contadorProveedores: number = Number(this.datosService.getItem('contadorProveedores')) || 1;
    
    const nuevoProveedor: Proveedor = {
      id: contadorProveedores,
      nombre: this.nombreProveedorNuevo,
      nit: this.nitProveedorNuevo,
      telefono: this.telefonoProveedorNuevo,
      correo: this.correoProveedorNuevo || ''
    };

    contadorProveedores++;
    this.datosService.setItem('contadorProveedores', contadorProveedores)

    const fecha = new Date().toLocaleString();
    let historial: string = this.datosService.getItem('historial') || '';
    const usuarioActual: Usuario = this.datosService.getItemTemp('usuarioActual');
    historial = `El usuario: ${usuarioActual.usuario} ha creado a ${nuevoProveedor.nombre}  ${fecha}\n${historial}.`;
    this.datosService.setItem('historial', historial);
    if(!this.esteProveedorYaExiste(nuevoProveedor)){
      this.proveedores.push(nuevoProveedor);
      this.datosService.setArray('proveedores', this.proveedores);
      this.nombreProveedorNuevo = '';
      this.nitProveedorNuevo = '';
      this.telefonoProveedorNuevo = '';
      this.correoProveedorNuevo = '';
      return;
    }
    return;
  }

  siguienteInput() {
    if (this.focoEnPrecioProducto) {
      const inputCantidad = document.getElementById('inputCantidad') as HTMLInputElement;
      inputCantidad.focus();
    }

    if (this.focoEnProductos) {
      const inputPrecio = document.getElementById('inputPrecioProducto') as HTMLInputElement;
      inputPrecio.focus();
    }
  }
  
  finalizarFacturaProveedor() {
    if (this.productosFacturaProveedor.length === 0) {
      this.alerta('No hay productos en la factura. Por favor, agrega al menos un producto antes de guardar.');
      return;
    }

    if (!this.inputProveedor) {
      this.alerta('Por favor, selecciona un proveedor.');
      return;
    }

    //encontramos el nuestro y lo copiaremos
    const proveedorIndex = this.proveedores.findIndex(p => p.nombre === this.inputProveedor);
    if (proveedorIndex === -1) {
      this.alerta('Proveedor no encontrado. Verifica la información.');
      return;
    }else{
      const proveedorEncontrado = this.proveedores[proveedorIndex];

      //tomamos el array de las facturas
      var facturasP = this.datosService.getArray('facturasP') || [];

      var totalFactura = 0;
      this.productosFacturaProveedor.forEach((p) => {
        totalFactura += p.precioTotal;
      })

      let contadorFacturasP: number = Number(this.datosService.getItem('contadorFacturasP')) || 1;
      //creamos un nuevo objeto factura usando el modelo de las facturas de los proveedores
      const nuevaFactura: FacturaProveedor = {

        id : contadorFacturasP,
        proveedorNit : proveedorEncontrado.nit,
        nombreProveedor : proveedorEncontrado.nombre,
        fecha : new Date(),
        cantidadTotal : this.productosFacturaProveedor.length,
        total: totalFactura,
        productos : this.productosFacturaProveedor,
        estaDevuelta: false
      };

      contadorFacturasP++;
      this.datosService.setItem('contadorFacturasP', contadorFacturasP);

      const fecha = new Date().toLocaleString();
      let historial: string = this.datosService.getItem('historial') || '';
      const usuarioActual: Usuario = this.datosService.getItemTemp('usuarioActual');
      historial = `El usuario: ${usuarioActual.usuario} ha proveido la factura ID: ${contadorFacturasP}  ${fecha}\n${historial}.`;
      this.datosService.setItem('historial', historial);

      facturasP.push(nuevaFactura);
      this.datosService.setArray('facturasP', facturasP);
      let productos = this.datosService.getArray('productos');
      this.productosFacturaProveedor.forEach((p) =>{
        productos.forEach((producto) => {
          if(p.nombre === producto.nombre){
            producto.proveedor = this.inputProveedor;
            producto.cantidad += Number(p.cantidad);
            producto.precioEncargo.push(p.precioUnitario);
            producto.cantidadEncargo.push(p.cantidad);
          }
        });
      });

      this.datosService.setArray('productos', productos);
      this.total = 0;

      // Limpiar los campos después de guardar
      this.productosFacturaProveedor = [];
      this.inputProveedor = '';
      this.nombreProducto = '';
      this.cantidadProducto = '';
      this.precioProducto = '';
    }
  }




  
  //este script hace que cuando den click por fuera de los inputs se cierren las sugerencias 
  @HostListener('document:click', ['$event'])onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    
    // Si el click NO fue en un input ni en la lista de sugerencias
    if (!target.closest('.inputs') && !target.closest('.lista-sugerencias')) {
        this.focoEnProductos = false;
        this.focoEnProveedores = false;
    }
  }



  eliminarProveedor(){
    this.proveedores.splice(this.filaSeleccionada, 1);
    this.guardarProveedores();
    this.modalEliminarProveedor = false;
    const fecha = new Date().toLocaleString();
    let historial: string = this.datosService.getItem('historial') || '';
    const usuarioActual: Usuario = this.datosService.getItemTemp('usuarioActual');
    historial = `El usuario: ${usuarioActual.usuario} ha eliminado a ${this.proveedores[this.filaSeleccionada].nombre}  ${fecha}\n${historial}.`;
    this.datosService.setItem('historial', historial);
    
    this.filaSeleccionada = -1
    return;
  }

  esteProveedorYaExiste(proveedorABuscar: Proveedor): boolean {
    const existe = this.proveedores.some(p => 
      p.nombre === proveedorABuscar.nombre || p.nit === proveedorABuscar.nit
    );

    if (existe) {
      this.alerta('El proveedor que estás tratando de ingresar usa datos (nombre o NIT) de un proveedor ya existente');
    }

    return existe;
  }

  seleccionarProvAEliminar(i: number):void{
    this.filaSeleccionada =  i;
    return;
  }

  edicionProveedor(i: number): void{
    this.modalEditarProveedor = true;
    this.nombreProveedorEditable = this.proveedores[i].nombre;
    this.nitProveedorEditable = String(this.proveedores[i].nit);
    this.telefonoProveedorEditable = String(this.proveedores[i].telefono);
    this.correoProveedorEditable = this.proveedores[i].correo;
    return;
  }

  editarProveedorDesdeModal():void {
    if(this.hayOtroProveedorConEstosDatos()){
      return;
    }
    
    this.proveedores[this.filaSeleccionada].correo = this.correoProveedorEditable;
    this.proveedores[this.filaSeleccionada].nombre = this.nombreProveedorEditable;
    this.proveedores[this.filaSeleccionada].nit = this.nitProveedorEditable;
    this.proveedores[this.filaSeleccionada].telefono = (this.telefonoProveedorEditable);
    this.modalEditarProveedor = false;
    this.datosService.setArray('proveedores', this.proveedores);
    const fecha = new Date().toLocaleString();
    let historial: string = this.datosService.getItem('historial') || '';
    const usuarioActual: Usuario = this.datosService.getItemTemp('usuarioActual');
    historial = `El usuario: ${usuarioActual.usuario} ha editado a ${this.proveedores[this.filaSeleccionada].nombre}  ${fecha}\n${historial}.`;
    this.datosService.setItem('historial', historial)
    return;
  }

  hayOtroProveedorConEstosDatos(): boolean {
    let i = 0;
    while(i < this.proveedores.length){
      if((this.correoProveedorEditable === this.proveedores[this.filaSeleccionada].correo && this.correoProveedorEditable !== '') ||  this.nombreProveedorEditable === this.proveedores[this.filaSeleccionada].nombre || this.nitProveedorEditable === this.proveedores[this.filaSeleccionada].nit || this.nitProveedorEditable === this.proveedores[this.filaSeleccionada].nit)
        this.alerta(`Alguno de los datos ya se encuentran presente en otro proveedor`)
        i++;
    }
    return false
  }

  eliminarProductoDeLaFactura(i: number): void{
    this.productosFacturaProveedor.splice(i, 1);
    this.calcularTotal();
    return;
  }

  cerrarModalAlerta(): void{
    this.modalAlerta = false;
    this.mensajeAlerta = '';
    return
  }

  alerta(alerta: string): void{
    this.mensajeAlerta = alerta;
    this.modalAlerta = true;
    return
  }

  calcularTotal(){
    this.total = this.productosFacturaProveedor.reduce((sum, p) => sum + p.precioTotal, 0);
    return;
  }
}



