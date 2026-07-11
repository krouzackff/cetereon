import { Component, ElementRef, HostListener, QueryList, ViewChildren } from '@angular/core';
import { Producto } from '../models/producto';
import { DatosService } from '../servicios/datos.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Proveedor } from '../models/proveedor';

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventario.component.html',
  styleUrls: ['./inventario.component.css']
})
export class InventarioComponent {
  modalModificarProducto: boolean = false;
  modalEliminar: boolean = false;
  modalCrear: boolean = false;

  proveedores: Proveedor[] = [];
  productos: Producto[] = [];
  productosFiltrados: Producto[] = [];
  constructor(private datosService: DatosService) {
    this.productos = this.datosService.getArray('productos');
    this.productosFiltrados = [...this.productos];
    this.proveedores = this.datosService.getArray('proveedores');
    this.contarProductosAgotados();
    this.contarProductosAgotandose();
    this.contarProductosCercaMin();
  }

  inpNombre: string = '';
  inpPrecioVenta: string = '';
  inpStock: string = '';
  inpProveedor: string = '';
  inpPrecioFactura: string = '';
  inpStockMinimo: string = '';
  inpCodigo: string = '';

  nombreProductoNuevo: string = '';
  codigoProductoNuevo: string = '';
  precioAlPublicoProductoNuevo: string = '';
  inputStockMin: string = '';

  filaSeleccionada: number = 0;

  focoEnProveedores: boolean = false;
  indiceActivo: number = 0;
  hacerScroll: boolean = false;

  sugerencias: Proveedor[] = [];

  productosAgotandose: number = 0;
  productosAgotados: number = 0;
  productosCercaMin: number = 0;

  diferenciaARestar: number = 0;

  busqueda: string = '';

  mensajeAlerta: string = '';
  modalAlerta: boolean = false;

  @ViewChildren('sugerenciaItem') elementosSugerencia!: QueryList<ElementRef>;

  abrirModalModificar(indice: number) {
    this.filaSeleccionada = -1;
    this.filaSeleccionada = indice;
    this.modalModificarProducto = true;
    this.inpNombre = this.productos[indice].nombre;
    this.inpPrecioVenta = String(this.productos[indice].precioAlPublico);
    this.inpStock = String(this.calcularTotalEncargo(this.productos[indice].cantidadEncargo));

    this.inpProveedor = this.productos[indice].proveedor;
    this.inpPrecioFactura = String(this.productos[indice].precioEncargo[0].toFixed(2));
    this.inpStockMinimo = String(this.productos[indice].stockMin);

    this.inpCodigo = String(this.productos[indice].codigo);

  }

  cerrarModalModificar() {
    this.modalModificarProducto = false;
  }


  eliminar() {
    this.productos.splice(this.filaSeleccionada, 1);
    this.datosService.setArray('productos', this.productos)
    this.modalEliminar = false;
    return;
  }

  modificarProducto() {
    const usuarioActual = this.datosService.getItemTemp('usuarioActual');
    if (usuarioActual.rol !== 'ADMIN') {
      this.alerta('Solo un administrador puede modificar productos');
      return;
    }

    if (this.verificarDatosEstenCorrectos()) {
      if (confirm('Todos los datos de esta pantalla sobreescribiran los datos de este producto. Esta seguro de esta accion?')) {
        if (Number(this.inpStock) !== this.productos[this.filaSeleccionada].cantidadEncargo.reduce((total, prod) => prod + total, 0)) {
          this.modificarStock();
        }
        this.productos[this.filaSeleccionada].nombre = this.inpNombre;
        this.productos[this.filaSeleccionada].precioAlPublico = Number(this.inpPrecioVenta);

        this.productos[this.filaSeleccionada].proveedor = this.inpProveedor;
        this.productos[this.filaSeleccionada].stockMin = Number(this.inpStockMinimo);

        this.productos[this.filaSeleccionada].codigo = this.inpCodigo;
        this.datosService.setArray('productos', this.productos)

        return
      }
    }
    this.cerrarModalModificar();
    return;
  }

  modificarStock(): void {
    if (this.productos[this.filaSeleccionada].cantidadEncargo.length === 0) {
      this.alerta('En esta ocasion no se puede modificar el stock de este producto porque no tiene encargos asociados. Para modificar el stock de este producto, primero debe crear un encargo para este producto');
      this.modalModificarProducto = false;
      return;
    }
    if (!Number.isInteger(Number(this.inpStock))) {
      this.alerta('El stock debe ser un numero entero');
      return;
    }
    if (Number(this.inpStock) < 0) {
      this.alerta('El stock no puede ser negativo');
      return;
    }
    if (this.inpStock === '') {
      this.alerta('ElStock no puede estar vacio');
      this.modalModificarProducto = false;
      return;
    }

    let stockActual: number = this.productos[this.filaSeleccionada].cantidadEncargo.reduce((total, prod) => prod + total, 0);

    //caso añadir stock
    if (Number(this.inpStock) > stockActual) {
      let diferencia: number = Number(this.inpStock) - stockActual;
      this.productos[this.filaSeleccionada].cantidadEncargo[0] += diferencia;
    } else {// caso restar stock
      this.diferenciaARestar = stockActual - Number(this.inpStock); // se utiliza una variable global para llamarse de manera recursiva por si falta restar stock en otro encargo
      if (this.diferenciaARestar >= this.productos[this.filaSeleccionada].cantidadEncargo[0]) {
        this.diferenciaARestar -= this.productos[this.filaSeleccionada].cantidadEncargo[0];
        this.productos[this.filaSeleccionada].precioEncargo.pop();
        this.productos[this.filaSeleccionada].cantidadEncargo.pop();
        if (this.diferenciaARestar > 0) {
          this.modificarStock();
        }
      } else {
        this.productos[this.filaSeleccionada].cantidadEncargo[0] -= this.diferenciaARestar;
        this.diferenciaARestar = 0;
      }
    }
    this.datosService.setArray('productos', this.productos);

    return;
  }

  verificarDatosEstenCorrectos(): boolean {
    if (!this.proveedores.some(p => p.nombre === this.inpProveedor)) {
      this.alerta('El proveedor que digitaste no existe');
      return false;
    }
    let i = 0;
    while (i < this.productos.length) {
      if (this.productos[i].codigo === this.inpCodigo) {
        if (i !== this.filaSeleccionada) {
          this.alerta('El codigo ya esta asociado otro producto')
          return false;
        }
      }
      i++;
    }
    return true;
  }

  buscarSugerencias() {
    const texto = this.inpProveedor.toLowerCase().trim();

    if (texto.length === 0) {
      this.sugerencias = [];
      return;
    }


    this.sugerencias = this.proveedores.filter(p =>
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

  @HostListener('document:click', ['$event']) onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.inputs') && !target.closest('.lista-sugerencias')) {
      this.focoEnProveedores = false;

    }
  }

  seleccionarProveedor(proveedor: Proveedor) {
    this.inpProveedor = proveedor.nombre;
    this.sugerencias = [];
    this.indiceActivo = 0;
  }

  seleccionarFila(indice: number) {
    this.filaSeleccionada = indice;
  }

  abrirModalModificarB() {
    this.abrirModalModificar(this.filaSeleccionada);
  }

  calcularTotalEncargo(cantidadEncargo: number[]): number {
    return cantidadEncargo.reduce((sum, element) => sum + element, 0);
  }

  contarProductosAgotandose(): void {
    this.productosAgotandose = this.productos.filter(p => (p.cantidadEncargo.reduce((total, productos) => productos + total, 0)) < p.stockMin).length;
  }

  contarProductosCercaMin(): void {
    this.productosCercaMin = this.productos.filter(p => {
      const existenciaTotal = p.cantidadEncargo.reduce((total, prod) => prod + total, 0);
      const limiteCercano = p.stockMin + 5;
      return existenciaTotal <= limiteCercano && existenciaTotal >= p.stockMin;
    }).length;
  }

  contarProductosAgotados(): void {
    this.productosAgotados = this.productos.filter(p => (p.cantidadEncargo.reduce((total, productos) => productos + total, 0)) === 0).length
  }

  guardarProductoDesdeModal() {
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

    const yaExisteProd = this.productos.some(p => p.nombre === this.nombreProductoNuevo || String(p.codigo) === this.codigoProductoNuevo);
    if (yaExisteProd) {
      this.alerta('El Nombre o el nit del producto nuevo ya se encuentra registrado en el sistema');
      return;
    }

    let contadorProductos: number = (Number(this.datosService.getItem('contadorProductos'))) || 1;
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

    this.productos.push(nuevoProducto);
    this.productosFiltrados.push(nuevoProducto);

    this.datosService.setArray('productos', this.productos);

    this.nombreProductoNuevo = '';
    this.codigoProductoNuevo = '';
    this.precioAlPublicoProductoNuevo = '';
    this.inputStockMin = '';
    this.modalCrear = false;
  }

  buscarProducto(): void {
    let texto = this.busqueda.toLowerCase().trim();
    this.productosFiltrados = this.productos.filter(p => p.nombre.toLowerCase().includes(texto) || p.codigo.toLowerCase().includes(texto));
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
