import { Routes } from '@angular/router';
import { Shell } from './layout/shell/shell';
import { Contact } from './contact/contact';

export const routes: Routes = [
  {
    path: '',
    component: Shell,
    children: [
      { path: '', redirectTo: 'contacts', pathMatch: 'full' },
      { path: 'contacts', component: Contact },
    ],
  },
  { path: '**', redirectTo: '' },
];
