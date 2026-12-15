import { Routes } from '@angular/router';
import { Shell } from './layout/shell/shell';
import { Contact } from './contact/contact';
import { AddTask } from './task/add-task/add-task';
import { Board } from './board/board';
import { Summary } from './summary/summary';

export const routes: Routes = [
  {
    path: '',
    component: Shell,
    children: [
      { path: '', redirectTo: 'summary', pathMatch: 'full' },
      { path: 'summary', component: Summary },
      { path: 'add-task', component: AddTask },
      { path: 'board', component: Board },
      { path: 'contacts', component: Contact },
    ],
  },
  { path: '**', redirectTo: '' },
];
