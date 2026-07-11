import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DatosService } from '../servicios/datos.service';

@Component({
  selector: 'app-backup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './manager-component.html',
  styleUrl: './manager-component.css',
})
export class ManagerComponent {
  mensaje: string = '';
  esError: boolean = false;

  mensajeAlerta: string = '';
  modalAlerta: boolean = false;

  // Lista de módulos disponibles
  private modulos = ['productos', 'clientes', 'facturasC', 'facturasP', 'proveedores'];
  private nombreModulos: { [key: string]: string } = {
    productos: 'Productos',
    clientes: 'Clientes',
    facturasC: 'Facturas de Cliente',
    facturasP: 'Facturas de Proveedor',
    proveedores: 'Proveedores'
  };

  // Mapeo de módulos a sus contadores correspondientes
  private contadores: { [key: string]: string } = {
    productos: 'contadorProductos',
    clientes: 'contadorClientes',
    facturasC: 'contadorFacturaC',
    facturasP: 'contadorFacturaP',
    proveedores: 'contadorProveedores'
  };

  constructor(private datosService: DatosService) { }

  // 📊 Contar items de un módulo
  contarItems(key: string): number {
    try {
      const data = this.datosService.getArray(key);
      return data ? data.length : 0;
    } catch {
      return 0;
    }
  }

  // 🔢 Obtener el ID más grande de un arreglo
  private obtenerMaxId(data: any[]): number {
    if (!data || data.length === 0) return 0;

    let maxId = 0;
    data.forEach(item => {
      if (item && typeof item.id === 'number' && item.id > maxId) {
        maxId = item.id;
      }
    });
    return maxId;
  }

  // 🔄 Actualizar un contador basado en el ID máximo + 1
  private actualizarContador(key: string, data: any[]): void {
    const contadorKey = this.contadores[key];
    if (!contadorKey) return;

    const maxId = this.obtenerMaxId(data);
    const nuevoValor = maxId + 1;

    this.datosService.setItem(contadorKey, String(nuevoValor));
    console.log(`✅ ${contadorKey} actualizado a ${nuevoValor} (máximo ID: ${maxId})`);
  }

  // 🔄 Actualizar TODOS los contadores basados en los datos actuales
  private actualizarTodosLosContadores(): void {
    this.modulos.forEach(key => {
      const data = this.datosService.getArray(key);
      this.actualizarContador(key, data);
    });
    console.log('✅ Todos los contadores actualizados');
  }

  // 📥 Descargar un módulo individual
  descargarModulo(key: string): void {
    try {
      const data = this.datosService.getArray(key);
      const nombre = this.nombreModulos[key] || key;
      this.descargarJSON(data, `${key}_${new Date().toISOString().slice(0, 10)}`);
      this.mostrarMensaje(`✅ Backup de "${nombre}" descargado exitosamente`, false);
    } catch (error) {
      this.mostrarMensaje(`❌ Error al descargar "${this.nombreModulos[key]}": ${(error as Error).message}`, true);
    }
  }

  // 📤 Restaurar un módulo individual
  restaurarModulo(event: Event, key: string): void {
    if (prompt('Digite la clave de tecnico para restaura el backup') !== 'Cetereon1029384756') {
      this.alerta('Clave incorrecta, no se puede restaurar el backup');
      return;
    }
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    const nombre = this.nombreModulos[key] || key;

    // ✅ NUEVA VALIDACIÓN: Verificar que el nombre del archivo coincida
    const nombreArchivo = file.name;
    const patronEsperado = new RegExp(`^${key}_\\d{4}-\\d{2}-\\d{2}\\.json$`);

    if (!patronEsperado.test(nombreArchivo)) {
      // Intentar con el formato sin fecha (por si acaso)
      if (nombreArchivo !== `${key}.json`) {
        this.mostrarMensaje(
          `❌ El archivo "${nombreArchivo}" no corresponde a "${nombre}"`,
          true
        );
        input.value = '';
        return;
      }
    }

    reader.onload = (e) => {
      try {
        const contenido = e.target?.result as string;
        const data = JSON.parse(contenido);

        // Validar que sea un array
        if (!Array.isArray(data)) {
          this.mostrarMensaje(`❌ El archivo no contiene un array válido para "${nombre}"`, true);
          return;
        }

        // Confirmar restauración
        if (!confirm(`⚠️ ¿Restaurar ${data.length} registros en "${nombre}"?\nSe perderán los datos actuales.`)) {
          return;
        }

        // Restaurar datos
        this.datosService.setArray(key, data);

        // Actualizar contador
        this.actualizarContador(key, data);

        this.mostrarMensaje(`✅ "${nombre}" restaurado exitosamente (${data.length} registros, contador actualizado)`, false);

      } catch (error) {
        this.mostrarMensaje(`❌ Error al restaurar "${nombre}": ${(error as Error).message}`, true);
      }
    };

    reader.readAsText(file);
    input.value = '';
  }

  // 📦 Descargar backup global (todos los módulos)
  descargarBackupGlobal(): void {
    try {
      const backupData: { [key: string]: any } = {};
      let totalItems = 0;

      this.modulos.forEach(key => {
        const data = this.datosService.getArray(key);
        backupData[key] = data;
        totalItems += data.length;
      });

      // Incluir los contadores actuales en el backup
      const contadoresData: { [key: string]: number } = {};
      Object.keys(this.contadores).forEach(key => {
        const contadorKey = this.contadores[key];
        contadoresData[key] = Number(this.datosService.getItem(contadorKey)) || 1;
      });

      const backupPackage = {
        version: '1.0',
        fecha: new Date().toLocaleString(),
        app: 'Cetereon',
        totalItems: totalItems,
        contadores: contadoresData,
        data: backupData
      };

      this.descargarJSON(backupPackage, `backup_completo_${new Date().toISOString().slice(0, 10)}`);
      this.mostrarMensaje(`✅ Backup completo descargado (${totalItems} registros)`, false);

    } catch (error) {
      this.mostrarMensaje(`❌ Error al descargar backup completo: ${(error as Error).message}`, true);
    }
  }

  // 📤 Restaurar backup global
  restaurarBackupGlobal(event: Event): void {
    if (prompt('Digite la clave de tecnico para restaura el backup') !== 'Cetereon1029384756') {
      this.alerta('Clave incorrecta, no se puede restaurar el backup');
      return;
    }

    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    // ✅ NUEVA VALIDACIÓN: Verificar nombre del backup global
    const nombreArchivo = file.name;
    const patronGlobal = /^backup_completo_\d{4}-\d{2}-\d{2}\.json$/;

    if (!patronGlobal.test(nombreArchivo)) {
      this.mostrarMensaje(
        `❌ El archivo "${nombreArchivo}" no es un backup global válido.`,
        true
      );
      input.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const contenido = e.target?.result as string;
        const backupPackage = JSON.parse(contenido);

        // Validar estructura
        if (!backupPackage.data || !backupPackage.version) {
          this.mostrarMensaje('❌ El archivo no es un backup válido de Cetereon', true);
          return;
        }

        // Contar items
        let totalItems = 0;
        this.modulos.forEach(key => {
          if (backupPackage.data[key]) {
            totalItems += backupPackage.data[key].length;
          }
        });

        // Confirmar
        if (!confirm(`⚠️ ¿Restaurar backup completo?\nFecha: ${backupPackage.fecha || 'desconocida'}\nTotal: ${totalItems} registros\nSe perderán todos los datos actuales.`)) {
          return;
        }

        // Restaurar cada módulo
        this.modulos.forEach(key => {
          if (backupPackage.data[key] && Array.isArray(backupPackage.data[key])) {
            this.datosService.setArray(key, backupPackage.data[key]);
          }
        });

        this.actualizarTodosLosContadores();

        this.mostrarMensaje(`✅ Backup completo restaurado (${totalItems} registros, contadores actualizados)`, false);

      } catch (error) {
        this.mostrarMensaje(`❌ Error al restaurar backup: ${(error as Error).message}`, true);
      }
    };

    reader.readAsText(file);
    input.value = '';
  }

  // 🔧 Función para forzar la actualización de todos los contadores (utilidad)
  actualizarContadoresManual(): void {
    this.actualizarTodosLosContadores();
    this.mostrarMensaje('✅ Todos los contadores han sido actualizados manualmente', false);
  }

  // 🛠️ Utilidad para descargar JSON
  private descargarJSON(data: any, nombreBase: string): void {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `${nombreBase}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  // 📨 Mostrar mensajes temporales
  private mostrarMensaje(texto: string, esError: boolean): void {
    this.mensaje = texto;
    this.esError = esError;

    if (this.timeout) {
      clearTimeout(this.timeout);
    }
    this.timeout = setTimeout(() => {
      this.mensaje = '';
    }, 5000);
  }

  private timeout: any;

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