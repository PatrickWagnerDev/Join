import { Routes } from '@angular/router';
import { authGuard } from './auth-guard';
import { Login } from './auth/login/login';
import { SignUp } from './auth/sign-up/sign-up';
import { Shell } from './layout/shell/shell';
import { Contact } from './contact/contact';
import { AddTask } from './task/add-task/add-task';
import { Board } from './board/board';

export const routes: Routes = [
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'contacts', pathMatch: 'full' },
      { path: 'add-task', component: AddTask },
      { path: 'board', component: Board },
      { path: 'contacts', component: Contact },
    ],
  },
  { path: 'login', component: Login },
  { path: 'sign-up', component: SignUp },
  { path: '**', redirectTo: '' },
];
