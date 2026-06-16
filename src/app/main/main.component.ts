import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { DatosService } from '../servicios/datos.service';
import { Usuario } from '../models/usuario';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-main',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule], // Añade RouterModule aquí
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css']
})
export class MainComponent {
  constructor(private router: Router, private datosService: DatosService) {

  }
  ngAfterViewInit() {
    this.pedirNombre();
  }
  @ViewChild('inputUsuario') inputUsuario!: ElementRef<HTMLInputElement>;

  // Referencia al input de clave
  @ViewChild('inputClave') inputClave!: ElementRef<HTMLInputElement>;
  @ViewChild('inputNombre') inputNombre!: ElementRef<HTMLInputElement>;


  navegarAPagina(ruta: string) {
    this.router.navigate([ruta]);
  }

  usuarioEnUso: Usuario = {
    usuario: '',
    clave: '',
    rol: '',
    nombre: ''
  };

  nombreTienda: string = '';
  inpUsuario: string = '';
  inpClave: string = '';
  inicioSesion: boolean = false;
  digitarNombreTienda: boolean = false;
  inpNombre: string = '';

  // focos para hostListener
  focusInpUsuario: boolean = false;
  focusInpClave: boolean = false;

  verModalUsuarioActivo: boolean = false;

  iniciarSesion(): void {


    const usuarios: Usuario[] = this.datosService.getArray('usuarios') || [];
    if(usuarios.length === 0){
      this.primerUsuario();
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
    this.usuarioEnUso = usuarios[usuarioIndice];
    this.datosService.setItemTemp('usuarioActual', this.usuarioEnUso);
    this.inicioSesion = false;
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
    if (this.inpNombre.length === 0) { alert('Ingresa un nombre valido'); return; }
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
    this.usuarioEnUso = this.datosService.getItem('usuarioActual');
  }

  verVentas(): void {

  }

  cerrarSesion(): void {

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

  editarInformacionUsuario(): void {

  }

  primerUsuario(): void{
    const nuevoUsuario: Usuario = {
      usuario: this.inpUsuario,
      clave: this.inpClave,
      rol: "ADMIN",
      nombre: "administrador"  
    }
    let usuarios: Usuario[] = this.datosService.getArray('usuarios') || [];
    usuarios.push(nuevoUsuario);
    this.datosService.setArray('usuarios', usuarios)
    return;
  }
}