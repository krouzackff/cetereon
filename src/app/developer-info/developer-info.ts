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

  legalText = `
  ⚖️ AVISO LEGAL - DERECHOS RESERVADOS

  Este software es propiedad intelectual de ANDRES DAVID RAMIREZ PAEZ 
  y se encuentra protegido por las leyes de propiedad intelectual 
  y derechos de autor.

  © ${new Date().getFullYear()} Andres David Ramirez Paez. Todos los derechos reservados.

  PROHIBICIONES:
  • Queda estrictamente prohibida la distribución, copia, reproducción, 
    modificación, ingeniería inversa, descompilación o cualquier otra 
    forma de explotación no autorizada de este software.

  • No está permitido el uso de este software en sistemas o equipos 
    sin la correspondiente licencia de uso otorgada por el titular 
    de los derechos.

  • La redistribución no autorizada de este software, ya sea total 
    o parcial, constituye un delito penal y civil.

  CONSECUENCIAS LEGALES:
  Cualquier persona o entidad que distribuya, utilice o posea 
  copias no autorizadas de este software será responsable ante 
  la ley por:

  1. Violación de derechos de autor (Ley 23 de 1982 - Colombia)
  2. Infracción a la propiedad intelectual (Decisión 351 de 1993 - CAN)
  3. Competencia desleal (Ley 256 de 1996 - Colombia)
  4. Delitos informáticos (Ley 1273 de 2009 - Colombia)

  Las sanciones pueden incluir:
  • Multas económicas significativas
  • Procesos penales con penas de prisión
  • Indemnizaciones por daños y perjuicios
  • Embargo de equipos y bienes

  RESPONSABILIDAD:
  El titular de los derechos no se hace responsable por el uso 
  indebido, daños o perjuicios derivados de la utilización no 
  autorizada de este software.

  El usuario acepta que el uso no autorizado de este software 
  es bajo su propio riesgo y responsabilidad, eximiendo al 
  desarrollador de cualquier responsabilidad civil o penal.

  CUALQUIER INTENTO DE ELUDIR ESTAS PROHIBICIONES SERÁ 
  PERSeguido CON TODA LA RIGUROSIDAD DE LA LEY.

  Para obtener una licencia legal de uso:
  📧 fcandres@gmail.com
  📱 +57 318 486 2612
`;

  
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