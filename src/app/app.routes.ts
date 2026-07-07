import { Routes } from '@angular/router';
import { VenderComponent } from './vender/vender.component';
import { ClientesComponent } from './clientes/clientes.component';
import { MainComponent } from './main/main.component';
import { ProveerComponent } from './proveer/proveer.component';
import { InventarioComponent } from './inventario/inventario.component';
import { FacturasComponent } from './facturas/facturas.component';
import { Utilidad } from './utilidad/utilidad';
import { ManagerComponent } from './manager-component/manager-component';
import { DeveloperInfoComponent } from './developer-info/developer-info';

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
      { path: 'utilidad', component: Utilidad },
      { path: 'manage' , component: ManagerComponent},
      { path: 'info', component: DeveloperInfoComponent}

      // Agrega más rutas hijas según necesites
    ]
  }
];
