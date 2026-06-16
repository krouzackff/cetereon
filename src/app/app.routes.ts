import { Routes } from '@angular/router';
import { VenderComponent } from './vender/vender.component';
import { ClientesComponent } from './clientes/clientes.component';
import { MainComponent } from './main/main.component';
import { ProveerComponent } from './proveer/proveer.component';
import { InventarioComponent } from './inventario/inventario.component';
import { FacturasComponent } from './facturas/facturas.component';
import { Utilidad } from './utilidad/utilidad';

export const routes: Routes = [
  {
    path: '',
    component: MainComponent,
    children: [
      { path: 'vender', component: VenderComponent },
      { path: 'clientes', component: ClientesComponent },
      { path: 'proveer', component: ProveerComponent },
      { path: 'inventario', component: InventarioComponent },
      { path: 'facturas', component: FacturasComponent },
      { path: 'utilidad', component: Utilidad }

      // Agrega más rutas hijas según necesites
    ]
  }
];
