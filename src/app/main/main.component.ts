import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { DatosService } from '../servicios/datos.service';
import { Usuario } from '../models/usuario';
import { FormsModule } from '@angular/forms';
import { FacturaCliente } from '../models/factura-cliente';
import { Prodfacturacliente } from '../models/prodfacturacliente';
@Component({
  selector: 'app-main',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css']
})
export class MainComponent {
  constructor(private router: Router, private datosService: DatosService) {
    this.verificarDispositivo();
  }
  ngAfterViewInit() {
    this.pedirNombre();
  }
  @ViewChild('inputUsuario') inputUsuario!: ElementRef<HTMLInputElement>;

  // Referencia al input de clave
  @ViewChild('inputClave') inputClave!: ElementRef<HTMLInputElement>;
  @ViewChild('inputNombre') inputNombre!: ElementRef<HTMLInputElement>;


  navegarAPagina(ruta: string) {
    if (this.usuarioEnUso.rol !== 'ADMIN' && ruta === 'manage') {
      return;
    } else if (ruta === 'info') {
      if (!confirm('Si prosigues a este apartado se borrara el progreso no guardado')) {
        return;
      }
    }

    this.router.navigate([ruta]);
  }

  usuarioEnUso: Usuario = {
    usuario: '',
    clave: '',
    rol: '',
    nombre: ''
  };

  roles: string[] = ['ADMIN', 'VENDEDOR'];
  rolSeleccionado: string = '';
  nombreTienda: string = '';
  inpUsuario: string = '';
  inpClave: string = '';
  inicioSesion: boolean = true;
  digitarNombreTienda: boolean = false;
  inpNombre: string = '';
  usuarioEditable: string = '';
  nombreEditable: string = '';
  claveEditable: string = '';
  confirmarClaveEditable = '';

  usuarioNuevo: string = '';
  nombreNuevo: string = '';
  contrasenaNuevo: string = '';

  dineroIngresando: string = '';
  dineroRetirando: string = '';

  dineroEnCaja: number = 0;
  transferenciaEnCaja: number = 0;

  // focos para hostListener
  focusInpUsuario: boolean = false;
  focusInpClave: boolean = false;

  verModalUsuarioActivo: boolean = false;
  modalVentas = false;
  modalProductosVenta: boolean = false;
  modalEditarUsuarios: boolean = false;
  modalCrearUsuario: boolean = false;
  modalCaja: boolean = false;
  modalIngresar: boolean = false;
  modalRetirar: boolean = false;
  modalAdministrarUsuarios: boolean = false;
  modalEliminarUsuario: boolean = false;

  ventas: FacturaCliente[] = [];
  productosVenta: Prodfacturacliente[] = [];
  usuarios: Usuario[] = [];

  efectivoSesion: number = 0;
  transferenciaSesion: number = 0;

  ingresandoA: string = '';
  retirandoDesde: string = '';
  historial: string = '';

  filaSeleccionada: number = -1;
  usuarioAEliminar: string = '';

  mensajeAlerta: string = '';
  modalAlerta: boolean = false;

  // 🔍 Verificar si hay que hacer backup diario
  verificarBackupDiario(): void {
    const hoy = new Date().toLocaleDateString();
    const ultimoBackup = this.datosService.getItem('ultimoBackupDiario');

    // Si no hay registro o es un día diferente
    if (ultimoBackup !== hoy) {

      // Esperar 2 segundos para que la app cargue completamente
      setTimeout(() => {
        this.realizarBackupDiario();
      }, 2000);
    } else {
    }
  }

  // 💾 Realizar el backup diario
  realizarBackupDiario(): void {
    try {
      // 1. Recolectar todos los datos
      const modulos = ['productos', 'clientes', 'facturasC', 'facturasP', 'proveedores', 'usuarios'];
      const backupData: { [key: string]: any } = {};
      let totalItems = 0;

      modulos.forEach(key => {
        const data = this.datosService.getArray(key);
        backupData[key] = data;
        totalItems += data.length;
      });

      // 2. Incluir contadores
      const contadores = {
        productos: Number(this.datosService.getItem('contadorProductos')) || 1,
        clientes: Number(this.datosService.getItem('contadorCliente')) || 1,
        facturasC: Number(this.datosService.getItem('contadorFacturaC')) || 1,
        facturasP: Number(this.datosService.getItem('contadorFacturaP')) || 1,
        proveedores: Number(this.datosService.getItem('contadorProveedores')) || 1
      };

      // 3. Crear paquete de backup
      const backupPackage = {
        version: '1.0',
        fecha: new Date().toLocaleString(),
        app: 'Cetereon',
        tipo: 'backup_automatico_diario',
        totalItems: totalItems,
        contadores: contadores,
        data: backupData
      };

      // 4. Descargar el archivo
      this.descargarBackup(backupPackage);

      // 5. Registrar que ya se hizo el backup hoy
      this.datosService.setItem('ultimoBackupDiario', new Date().toLocaleDateString());

      // 6. Mostrar notificación (opcional)
      this.mostrarNotificacionBackup(totalItems);

    } catch (error) {
      console.error('❌ Error en backup diario:', error);
    }
  }

  // 📥 Descargar el backup
  private descargarBackup(data: any): void {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `backup_automatico_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  // 🔔 Mostrar notificación al usuario
  private mostrarNotificacionBackup(totalItems: number): void {
    // Usar la función de notificación de tu app o un alert simple
    if (confirm(
      `📦 Backup automático del día completado.\n\n` +
      `📊 ${totalItems} registros guardados.\n` +
      `📅 ${new Date().toLocaleDateString()}\n\n` +
      `El archivo se ha descargado automáticamente.\n` +
      `¿Deseas ver la carpeta de descargas?`
    )) {
      // No podemos abrir la carpeta, pero podemos mostrar un mensaje
      this.alerta('✅ El archivo está en tu carpeta de descargas.');
    }
  }


  iniciarSesion(): void {
    let usuarios: Usuario[] = this.datosService.getArray('usuarios') || [];
    if (usuarios.length === 0) {
      if (!this.primerUsuario()) {
        return;
      }
      usuarios = this.datosService.getArray('usuarios');
      let usuarioIndice = usuarios.findIndex(u => u.usuario === this.inpUsuario);
      this.usuarioEnUso = usuarios[usuarioIndice];
      this.datosService.setItemTemp('usuarioActual', this.usuarioEnUso);
      this.inpUsuario = '';
      this.inpClave = '';
      this.inicioSesion = false;

      this.inicioSesion = false;
      return;
    }
    let usuarioIndice = usuarios.findIndex(u => u.usuario === this.inpUsuario);
    if (usuarioIndice === -1) {
      this.inputUsuario.nativeElement.classList.add('error-input');
      this.inputUsuario.nativeElement.classList.add('shake-input');
      this.inputUsuario.nativeElement.focus();
      setTimeout(() => {
        this.inputUsuario.nativeElement.classList.remove('shake-input');
      }, 500);
      return
    }
    if (usuarios[usuarioIndice].clave !== this.inpClave) {
      this.inputUsuario.nativeElement.classList.remove('error-input');
      this.inputClave.nativeElement.classList.add('error-input');
      this.inputClave.nativeElement.classList.add('shake-input');
      this.inputClave.nativeElement.focus();
      setTimeout(() => {
        this.inputClave.nativeElement.classList.remove('shake-input');
      }, 500);
      return
    }
    this.verificarBackupDiario();
    this.usuarioEnUso = usuarios[usuarioIndice];
    this.datosService.setItemTemp('usuarioActual', this.usuarioEnUso);
    this.inpUsuario = '';
    this.inpClave = '';
    this.inicioSesion = false;
    this.verificarDispositivo();
    return;
  }

  pedirNombre(): void {
    let nombre: string = this.datosService.getItem('nombreTienda') || '';
    if (nombre.length === 0) {
      this.digitarNombreTienda = true;
      return;
    }
    this.nombreTienda = nombre;
    return;
  }

  guardarNombre(): void {
    if (this.inpNombre.length === 0) { this.alerta('Ingresa un nombre valido'); return; }
    let nombreTienda: string = '';
    if (this.inpNombre.length > 0) {
      if (confirm(`Guardar ${this.inpNombre} como el nombre de tu negocio`)) {
        nombreTienda = this.inpNombre;
        this.datosService.setItem('nombreTienda', nombreTienda);
        this.digitarNombreTienda = false;
        this.pedirNombre();
        return;
      }
    }
    return;
  }

  abrirModalUsuarioActivo(): void {
    this.verModalUsuarioActivo = true;
    this.efectivoSesion = Number(this.datosService.getItemTemp('efectivoSesion')) || 0;
    this.transferenciaSesion = Number(this.datosService.getItemTemp('transferenciaSesion')) || 0;
    return;
  }

  verVentas(): void {
    this.modalVentas = true;
    this.ventas = this.datosService.getArrayTemp('ventasEnSesion');
    return;
  }

  cerrarSesion(): void {
    this.usuarioEnUso.clave = '';
    this.usuarioEnUso.nombre = '';
    this.usuarioEnUso.usuario = '';
    this.usuarioEnUso.rol = '';
    this.inicioSesion = true;
    this.datosService.setItemTemp('usuarioActual', this.usuarioEnUso);
    this.datosService.clearKey('transferenciaSesion');
    this.datosService.clearKey('efectivoSesion')
    this.verModalUsuarioActivo = false;
    this.limpiarMetricasDeSesion();
  }

  limpiarMetricasDeSesion(): void {
    this.ventas = [];
    this.datosService.setArrayTemp('ventasEnSesion', this.ventas);
    return;
  }

  @HostListener('document:keydown', ['$event'])
  manejarTeclas(event: KeyboardEvent) {
    if (this.focusInpUsuario) {
      if (event.key === 'Enter') {
        this.inputClave.nativeElement.focus();
        return;
      }
    }

    if (this.focusInpClave) {
      if (event.key === 'Enter') {
        this.iniciarSesion();
        return;
      }
    }

    if (this.digitarNombreTienda) {
      if (event.key === 'Enter') {
        this.guardarNombre();
        return;
      }
    }
    return;
  }

  falsificarFocus(): void {
    this.focusInpUsuario = false;
    this.focusInpClave = false;
  }

  editarClaveUsuarioEnUso(): void {
    this.claveEditable = '';
    this.confirmarClaveEditable = ''
    this.modalEditarUsuarios = true;
    return;

  }

  guardarNuevaClaveUsuarioEnUso(): void {

    if (this.claveEditable.length === 0) {
      this.alerta('Completa los campos!');
      return;
    } else if (this.claveEditable !== this.confirmarClaveEditable) {
      this.alerta(`Las claves no coinciden`);
      return;
    } else if (this.confirmarClaveEditable.length < 4) {
      this.alerta(`La clave debe ser de al menos 4 digitos`);
      return;
    }

    let usuarios: Usuario[] = this.datosService.getArray('usuarios')
    usuarios.forEach(u => {
      if (u.usuario === this.usuarioEnUso.usuario) {
        u.clave = this.claveEditable
      }
    });
    this.alerta('Clave actualizada exitosamente');
    this.datosService.setArray('usuarios', usuarios);
    this.modalEditarUsuarios = false;
    this.claveEditable = '';
    this.confirmarClaveEditable = '';
    return;
  }

  primerUsuario(): boolean {
    if (this.inpClave.length < 4 || this.inpUsuario.length < 4) {
      this.alerta('La clave y el usuario debe ser de al menos 4 digitos');
      return false;
    } else if (this.inpUsuario.length > 18) {
      this.alerta('El usuario debe ser de menos de 18 digitos');
      return false;
    }
    const nuevoUsuario: Usuario = {
      usuario: this.inpUsuario,
      clave: this.inpClave,
      rol: "ADMIN",
      nombre: this.inpUsuario
    }

    let usuarios: Usuario[] = this.datosService.getArray('usuarios') || [];
    usuarios.push(nuevoUsuario);
    this.datosService.setArray('usuarios', usuarios)
    return true;
  }

  cerrarVentasSesion(): void {
    this.modalVentas = false;
    this.ventas = [];
    return;
  }

  verProductosVenta(i: number): void {
    this.productosVenta = this.ventas[i].productos;
    this.modalProductosVenta = true;
    return;
  }

  cerrarProductosVentaSesion(): void {
    this.productosVenta = [];
    this.modalProductosVenta = false;
    return;
  }

  cerrarModalCrear(): void {
    this.modalCrearUsuario = false;
    this.limpiarModalCrear();
    return;
  }

  guardarUsuarioNuevo(): void {
    if (this.usuarioEnUso.rol !== 'ADMIN') {
      this.alerta(`No cuentas con los permisos de crear usuario`);
      return;
    }

    if (this.usuarioNuevo.length === 0 || this.nombreNuevo.length === 0 || this.contrasenaNuevo.length === 0 || this.rolSeleccionado.length === 0) {
      this.alerta('Complete todos los datos');
      return;
    }

    let usuarios: Usuario[] = this.datosService.getArray('usuarios');
    let usuarioEncontrado: boolean = usuarios.some(u => u.usuario === this.usuarioNuevo || u.nombre === this.nombreNuevo);

    if (usuarioEncontrado) {
      this.alerta('Ya existe un registro con este nombre o usuario');
      return;
    }

    if (this.contrasenaNuevo.length < 4) {
      this.alerta('La clave debe ser de al menos 4 digitos');
      return;
    }

    if (this.usuarioNuevo.length > 18 || this.nombreNuevo.length > 18) {
      this.alerta('El usuario y el nombre debe ser menor a 18 digitos')
      return;
    }

    let usuarioCreando: Usuario = {
      usuario: this.usuarioNuevo,
      nombre: this.nombreNuevo,
      clave: this.contrasenaNuevo,
      rol: this.rolSeleccionado
    }

    usuarios.push(usuarioCreando);
    this.datosService.setArray('usuarios', usuarios);
    this.limpiarModalCrear();
    return
  }

  limpiarModalCrear(): void {
    this.usuarioNuevo = '';
    this.nombreNuevo = '';
    this.contrasenaNuevo = '';
    this.rolSeleccionado = '';
    return
  }

  ingresarDinero(): void {
    if (this.dineroIngresando.length === 0) {
      this.alerta('Ingresa un valor');
      return;
    } else if (isNaN(Number(this.dineroIngresando))) {
      this.alerta('El valor ingresado no es un numero')
      return;
    } else if (Number(this.dineroIngresando) < 0) {
      this.alerta('Ingresa un numero positivo')
      return;
    }

    if (this.ingresandoA === 'EFECTIVO') {
      let efectivoEnCaja: number = Number(this.datosService.getItem('efectivoEnCaja')) || 0;
      efectivoEnCaja += Number(this.dineroIngresando);
      this.datosService.setItem('efectivoEnCaja', efectivoEnCaja)
    } else {
      let transferenciaEnCaja: number = Number(this.datosService.getItem('transferenciaEnCaja')) || 0;
      transferenciaEnCaja += Number(this.dineroIngresando);
      this.datosService.setItem('transferenciaEnCaja', transferenciaEnCaja);

    }
    let historial: string = this.datosService.getItem('historial');
    let contadorHistorial: number = Number(this.datosService.getItem('contadorHistorial')) || 1;

    const fecha = new Date().toLocaleString();
    historial = `${contadorHistorial}) 🔼 El usuario: ${this.usuarioEnUso.usuario} ha ingresado ${this.dineroIngresando} en ${this.ingresandoA} el ${fecha}\n${historial}.`;
    this.datosService.setItem('historial', historial);
    contadorHistorial++;
    this.datosService.setItem('contadorHistorial', contadorHistorial);
    this.abrirModalCaja();
    this.cerrarModalIngresar();
    return;
  }

  retirarDinero(): void {
    if (this.usuarioEnUso.rol !== 'ADMIN') {
      this.alerta('No posees los permisos para realizar esta operacion');
      return;
    }
    if (this.dineroRetirando.length === 0) {
      this.alerta('Ingresa un valor');
      return;
    } else if (isNaN(Number(this.dineroRetirando))) {
      this.alerta('El valor ingresado no es un numero')
      return;
    } else if (Number(this.dineroRetirando) < 0) {
      this.alerta('Ingresa un numero positivo')
      return;
    }

    if (this.retirandoDesde === 'EFECTIVO') {
      let efectivoEnCaja: number = Number(this.datosService.getItem('efectivoEnCaja')) || 0;

      if (efectivoEnCaja < Number(this.dineroRetirando)) {
        this.alerta('No hay suficiente dinero en efectivo');
        return;
      }

      efectivoEnCaja -= Number(this.dineroRetirando);
      this.datosService.setItem('efectivoEnCaja', efectivoEnCaja)
      this.dineroEnCaja = this.datosService.getItem('efectivoEnCaja');
    } else {
      let transferenciaEnCaja: number = Number(this.datosService.getItem('transferenciaEnCaja')) || 0;

      if (transferenciaEnCaja < Number(this.dineroRetirando)) {
        this.alerta('No hay suficiente dinero en transferencia');
        return;
      }

      transferenciaEnCaja -= Number(this.dineroRetirando);
      this.datosService.setItem('transferenciaEnCaja', transferenciaEnCaja);
    }
    let historial: string = this.datosService.getItem('historial');
    let contadorHistorial: number = Number(this.datosService.getItem('contadorHistorial')) || 1;
    const fecha = new Date().toLocaleString();
    historial = `${contadorHistorial}) 🔻 El usuario: ${this.usuarioEnUso.usuario} ha retirado ${this.dineroRetirando} en ${this.retirandoDesde} el ${fecha}\n${historial}`;
    this.datosService.setItem('historial', historial);
    contadorHistorial++;
    this.datosService.setItem('contadorHistorial', contadorHistorial)
    this.abrirModalCaja();
    this.cerrarModalRetirar();
    return;
  }

  abrirModalIngresar(ingresandoA: string): void {
    this.modalIngresar = true;
    this.ingresandoA = ingresandoA;
    return;
  }

  abrirModalRetirar(retirandoDesde: string): void {
    this.modalRetirar = true;
    this.retirandoDesde = retirandoDesde;
    return;
  }

  cerrarModalIngresar(): void {
    this.modalIngresar = false;
    this.dineroIngresando = '';
    return;
  }

  cerrarModalRetirar(): void {
    this.modalRetirar = false;
    this.dineroRetirando = '';
    return;
  }

  abrirModalCaja(): void {
    this.historial = this.datosService.getItem('historial');
    this.dineroEnCaja = Number(this.datosService.getItem('efectivoEnCaja'));
    this.transferenciaEnCaja = Number(this.datosService.getItem('transferenciaEnCaja'));
    this.modalCaja = true;
    return;
  }

  seleccionarFila(i: number): void {
    this.filaSeleccionada = i;
    return;
  }

  abrirModalEliminarUsuario(): void {
    if (this.usuarioEnUso.rol !== 'ADMIN') {
      this.alerta(`No cuentas con los permisos necesarios`);
      return;
    }
    this.modalEliminarUsuario = true
    this.usuarios = this.datosService.getArray('usuarios');
    this.usuarioAEliminar = this.usuarios[this.filaSeleccionada].nombre
    return;
  }

  cerrarModalEliminarUsuario() {
    this.modalEliminarUsuario = false;
    this.usuarioAEliminar = '';
    return;
  }

  abrirModalAdministrarUsuarios(): void {
    this.modalAdministrarUsuarios = true;
    this.usuarios = this.datosService.getArray('usuarios');
    return;
  }

  cerrarModalAdministrarUsuario(): void {
    this.modalAdministrarUsuarios = false;
    this.filaSeleccionada = -1;
    return;
  }

  eliminarUsuario(): void {
    if (this.usuarios[this.filaSeleccionada].usuario === this.usuarioEnUso.usuario) {
      this.alerta(`No puedes borrarte a ti mismo`);
      return;
    }
    let historial: string = this.datosService.getItem('historial');
    let contadorHistorial: number = Number(this.datosService.getItem('contadorHistorial')) || 1;

    const fecha = new Date().toLocaleString();
    historial = `${contadorHistorial}) El usuario: ${this.usuarioEnUso.usuario} ha eliminado a ${this.usuarios[this.filaSeleccionada].nombre} el ${fecha}\n${historial}.`;
    this.datosService.setItem('historial', historial);
    contadorHistorial++;
    this.datosService.setItem('contadorHistorial', contadorHistorial)
    this.usuarios.splice(this.filaSeleccionada, 1);
    this.datosService.setArray('usuarios', this.usuarios);
    this.cerrarModalEliminarUsuario();
    return;
  }

  private generarDeviceId(): string {
    if (window.electronAPI && window.electronAPI.isElectron) {
      // ID real basado en MAC address + CPU + hostname (estable entre reinicios)
      return window.electronAPI.getDeviceId();
    }

    // Fallback solo para modo navegador/desarrollo (no debería usarse en producción)
    const uniqueString = `${navigator.userAgent}|${navigator.language}|${navigator.platform}`;
    return this.hashString(uniqueString);
  }

  /**
   * Genera un hash simple
   */
  private hashString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return 'DEV-' + Math.abs(hash).toString(16).padStart(8, '0');
  }

  /**
   * Función principal: verifica si es el dispositivo autorizado
   */
  esDispositivoAutorizado(): boolean {
    const FIRST_TIME_KEY = 'first_time_use';
    const DEVICE_ID_KEY = 'device_id';

    const isFirstTime = this.datosService.getItem(FIRST_TIME_KEY);

    if (isFirstTime === null || isFirstTime === undefined) {
      // Primera vez - guardar dispositivo
      const deviceId = this.generarDeviceId();
      this.datosService.setItem(DEVICE_ID_KEY, deviceId);
      this.datosService.setItem(FIRST_TIME_KEY, false);
      return true;
    }

    const deviceIdGuardado = this.datosService.getItem(DEVICE_ID_KEY);
    const deviceIdActual = this.generarDeviceId();

    if (deviceIdGuardado !== deviceIdActual) {
      console.warn('⚠️ Dispositivo no autorizado');
      return false;
    }

    return true;
  }

  verificarDispositivo(): void {
    if (!this.esDispositivoAutorizado()) {
      this.alerta('⚠️ Este software solo puede ser utilizado en el equipo autorizado.');
      this.inicioSesion = true;
      this.bloquearAcceso();
    }
  }

  /**
   * bloquear el acceso al sistema
   */
  bloquearAcceso(): void {
    sessionStorage.clear();
    window.location.href = '/acceso-denegado';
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