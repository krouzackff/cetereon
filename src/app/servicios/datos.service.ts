import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DatosService {

  constructor() { }

  getArray(key: string): any[] {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  setArray(key: string, array: any[]): void {
    localStorage.setItem(key, JSON.stringify(array));
  }

  clearKey(key: string): void {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  }

  getItem(key: string): any {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : '';
  }

  setItem(key: string, array: any): void {
    localStorage.setItem(key, JSON.stringify(array));
  }

  getItemTemp(key: string): any {
    const data = sessionStorage.getItem(key);
    return data ? JSON.parse(data) : '';
  }
  

  setItemTemp(key: string, array: any): void {
    sessionStorage.setItem(key, JSON.stringify(array));
  }

  getArrayTemp(key: string): any[] {
    const data = sessionStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  setArrayTemp(key: string, array: any[]): void {
    sessionStorage.setItem(key, JSON.stringify(array));
  }
}
