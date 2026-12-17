import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { ShellComponent } from './layout/shell.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { StockComponent } from './stock/stock.component';
import { DemandesComponent } from './demandes/demandes.component';
import { DevisComponent } from './devis/devis.component';
import { CommandesComponent } from './commandes/commandes.component';
import { RapportsComponent } from './rapports/rapports.component';
import { UtilisateursComponent } from './utilisateurs/utilisateurs.component';
import { ParametresComponent } from './parametres/parametres.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: ShellComponent,
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'stock', component: StockComponent },
      { path: 'demandes', component: DemandesComponent },
      { path: 'devis', component: DevisComponent },
      { path: 'commandes', component: CommandesComponent },
      { path: 'rapports', component: RapportsComponent },
      { path: 'utilisateurs', component: UtilisateursComponent },
      { path: 'parametres', component: ParametresComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
