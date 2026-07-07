import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-developer-info',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './developer-info.html',
  styleUrl: './developer-info.css',
})
export class DeveloperInfoComponent implements OnInit {
  
  developer = {
    nombre: 'Andres',
    titulo: 'Desarrollador Full Stack',
    empresa: 'Nedev',
    email: 'fcandres@gmail.com',
    telefono: '+57 318 486 2612',
    sitioWeb: 'https://github.com/krouzackff',
    github: 'https://github.com/krouzackff',
    linkedin: 'https://www.linkedin.com/in/andres-designer-undefined-20668a420/',
    version: '1.0.0',
    fecha: '2026',
    tecnologias: [
      'Angular 17+',
      'TypeScript',
      'JavaScript',
      'HTML5',
      'CSS3',
      'Node.js',
    ],
    caracteristicas: [
      'Gestión de inventario',
      'Facturación electrónica',
      'Control de clientes',
      'Reportes en Excel',
      'Múltiples métodos de pago',
      'Historial de ventas',
      'Gestión de usuarios',
      'Dashboard interactivo'
    ]
  };

  isModalOpen: boolean = true;

  constructor() { }

  ngOnInit(): void {
  }


  cerrarModalDev(): void {
    this.isModalOpen = false;
  }

  // Para cerrar al hacer clic fuera del modal
  cerrarFondoDev(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.cerrarModalDev();
    }
  }
}