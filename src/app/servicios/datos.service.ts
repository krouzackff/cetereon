// datos.service.ts
import { Injectable } from '@angular/core';

declare global {
  interface Window {
    electronAPI?: {
      storeGet: (key: string) => any;
      storeGetArray: (key: string) => any[];
      storeSet: (key: string, value: any) => boolean;
      storeHas: (key: string) => boolean;
      storeDelete: (key: string) => boolean;
      storeClear: () => boolean;
      storeKeys: () => string[];
      storeSize: () => number;
      getDeviceId: () => string;
      isElectron: boolean;
    };
  }
}

@Injectable({
  providedIn: 'root'
})
export class DatosService {

  // true si corremos dentro de Electron (con preload cargado correctamente)
  private useElectron: boolean = false;

  constructor() {
    this.useElectron = !!(window.electronAPI && window.electronAPI.isElectron);

    if (this.useElectron) {
      console.log('✅ Electron Store disponible vía IPC');
      this.inicializarStore();
    } else {
      console.warn('⚠️ No se detectó Electron, usando localStorage como fallback');
    }
  }

  /**
   * Inicializa el store con estructura básica (solo la primera vez)
   */
  private inicializarStore(): void {
    if (!this.hasItem('initialized')) {
      this.setItem('initialized', true);
      this.setArray('facturasC', []);
      this.setArray('facturasP', []);
      this.setArray('productos', []);
      this.setArray('clientes', []);
      this.setArray('proveedores', []);
      this.setArray('usuarios', []);
      this.setItem('contadorFacturaC', 1);
      this.setItem('contadorFacturaP', 1);
      this.setItem('efectivoEnCaja', 0);
      this.setItem('transferenciaEnCaja', 0);
      this.setItem('historial', '');
      console.log('📁 Store inicializado con estructura base');
    }
  }

  /**
   * Obtiene un array del store
   */
  getArray(key: string): any[] {
    try {
      if (this.useElectron) {
        return window.electronAPI!.storeGetArray(key);
      }
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error(`Error al obtener array ${key}:`, error);
      return [];
    }
  }

  /**
   * Guarda un array en el store
   * Advierte si supera 40MB y avisa si supera el límite de 60MB
   */
  setArray(key: string, array: any[]): void {
    try {
      const size = new Blob([JSON.stringify(array)]).size;
      const sizeInMB = size / (1024 * 1024);

      if (sizeInMB > 60) {
        console.warn(`⚠️ El array ${key} excede el límite de 60MB (${sizeInMB.toFixed(2)}MB)`);
      } else if (sizeInMB > 40) {
        console.warn(`⚠️ Advertencia: el array ${key} superó los 40MB (${sizeInMB.toFixed(2)}MB). Acercándose al límite.`);
      }

      if (this.useElectron) {
        window.electronAPI!.storeSet(key, array);
        return;
      }
      localStorage.setItem(key, JSON.stringify(array));
    } catch (error) {
      console.error(`Error al guardar array ${key}:`, error);
      try {
        localStorage.setItem(key, JSON.stringify(array));
        console.log(`✅ ${key} guardado en localStorage como fallback`);
      } catch (fallbackError) {
        console.error(`❌ Error crítico al guardar ${key}:`, fallbackError);
      }
    }
  }

  /**
   * Obtiene un valor simple del store
   */
  getItem(key: string): any {
    try {
      if (this.useElectron) {
        return window.electronAPI!.storeGet(key);
      }
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error(`Error al obtener item ${key}:`, error);
      return null;
    }
  }

  /**
   * Guarda un valor simple en el store
   */
  setItem(key: string, value: any): void {
    try {
      if (this.useElectron) {
        window.electronAPI!.storeSet(key, value);
        return;
      }
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error al guardar item ${key}:`, error);
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (fallbackError) {
        console.error(`Error crítico al guardar ${key}:`, fallbackError);
      }
    }
  }

  /**
   * Elimina un item del store
   */
  removeItem(key: string): void {
    try {
      if (this.useElectron) {
        window.electronAPI!.storeDelete(key);
        return;
      }
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error al eliminar ${key}:`, error);
    }
  }

  /**
   * Verifica si existe una clave en el store
   */
  hasItem(key: string): boolean {
    try {
      if (this.useElectron) {
        return window.electronAPI!.storeHas(key);
      }
      return localStorage.getItem(key) !== null;
    } catch (error) {
      console.error(`Error al verificar ${key}:`, error);
      return false;
    }
  }

  /**
   * Obtiene el tamaño actual del store en MB
   */
  getStoreSize(): number {
    try {
      if (this.useElectron) {
        return window.electronAPI!.storeSize();
      }
      let totalSize = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          const value = localStorage.getItem(key);
          if (value) totalSize += value.length;
        }
      }
      return totalSize / (1024 * 1024);
    } catch (error) {
      console.error('Error al obtener tamaño del store:', error);
      return 0;
    }
  }

  /**
   * Limpia todo el store
   */
  clearStore(): void {
    try {
      if (this.useElectron) {
        window.electronAPI!.storeClear();
        return;
      }
      localStorage.clear();
      console.log('🧹 Store limpiado completamente');
    } catch (error) {
      console.error('Error al limpiar store:', error);
    }
  }

  /**
   * Obtiene todas las claves del store
   */
  getKeys(): string[] {
    try {
      if (this.useElectron) {
        return window.electronAPI!.storeKeys();
      }
      return Object.keys(localStorage);
    } catch (error) {
      console.error('Error al obtener claves:', error);
      return [];
    }
  }

  /**
   * Verifica el espacio disponible en el store (advierte a partir de 40MB)
   */
  checkStorageSpace(): { used: number, available: number, percentage: number } {
    const used = this.getStoreSize();
    const available = 60;

    if (used > 40) {
      console.warn(`⚠️ El almacenamiento total superó los 40MB (${used.toFixed(2)}MB de ${available}MB)`);
    }

    const percentage = (used / available) * 100;
    return { used, available, percentage };
  }

  // ============================================
  // MÉTODOS PARA DATOS TEMPORALES (sesión)
  // ============================================

  getItemTemp(key: string): any {
    try {
      const data = sessionStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error(`Error al obtener item temporal ${key}:`, error);
      return null;
    }
  }

  setItemTemp(key: string, value: any): void {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error al guardar item temporal ${key}:`, error);
    }
  }

  getArrayTemp(key: string): any[] {
    try {
      const data = sessionStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error(`Error al obtener array temporal ${key}:`, error);
      return [];
    }
  }

  setArrayTemp(key: string, array: any[]): void {
    try {
      sessionStorage.setItem(key, JSON.stringify(array));
    } catch (error) {
      console.error(`Error al guardar array temporal ${key}:`, error);
    }
  }

  clearSession(): void {
    try {
      sessionStorage.clear();
      console.log('🧹 Sesión limpiada');
    } catch (error) {
      console.error('Error al limpiar sesión:', error);
    }
  }

  /**
   * Exporta todos los datos del store (para backup)
   */
  exportAllData(): any {
    try {
      const data: any = {};
      const keys = this.getKeys();

      for (const key of keys) {
        if (!key.startsWith('_')) {
          data[key] = this.getItem(key);
        }
      }

      return data;
    } catch (error) {
      console.error('Error al exportar datos:', error);
      return null;
    }
  }

  /**
   * Importa datos al store (restaurar backup)
   */
  importAllData(data: any): void {
    try {
      for (const key in data) {
        if (data.hasOwnProperty(key)) {
          this.setItem(key, data[key]);
        }
      }
      console.log('📥 Datos importados correctamente');
    } catch (error) {
      console.error('Error al importar datos:', error);
    }
  }

  clearKey(key: string): void {
    try {
      if (this.useElectron) {
        const existe = window.electronAPI!.storeHas(key);
        if (existe) {
          window.electronAPI!.storeDelete(key);
          console.log(`🗑️ Clave "${key}" eliminada del store`);
        } else {
          console.warn(`⚠️ La clave "${key}" no existe en el store`);
        }
        return;
      }
      localStorage.removeItem(key);
      console.log(`🗑️ Clave "${key}" eliminada de localStorage`);
    } catch (error) {
      console.error(`Error al eliminar la clave "${key}":`, error);
      try {
        localStorage.removeItem(key);
        console.log(`🗑️ Clave "${key}" eliminada de localStorage (fallback)`);
      } catch (fallbackError) {
        console.error(`Error crítico al eliminar "${key}":`, fallbackError);
      }
    }
  }
} 