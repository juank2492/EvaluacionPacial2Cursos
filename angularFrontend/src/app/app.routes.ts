import { Routes } from '@angular/router';
import { LoginComponent } from './login.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { DashboardHomeComponent } from './dashboard/dashboard-home.component';
import { UsuariosComponent } from './usuarios/usuarios.component';
import { CursosComponent } from './cursos/cursos.component';
import { InscripcionesComponent } from './inscripciones/inscripciones.component';

export const routes: Routes = [
  { path: '', component: LoginComponent },
  {
    path: 'dashboard',
    component: DashboardComponent,
    children: [
      { path: '', component: DashboardHomeComponent },
      { path: 'usuarios', component: UsuariosComponent },
      { path: 'cursos', component: CursosComponent },
      { path: 'inscripciones', component: InscripcionesComponent }
    ]
  },
  { path: '**', redirectTo: '' }
];
