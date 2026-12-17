import { Routes } from '@angular/router';
import { authGuard, guestOnlyGuard } from './auth-guard';
import { Login } from './auth/login/login';
import { SignUp } from './auth/sign-up/sign-up';
import { Shell } from './layout/shell/shell';
import { Contact } from './contact/contact';
import { AddTask } from './task/add-task/add-task';
import { Board } from './board/board';
import { Summary } from './summary/summary';
import { Help } from './help/help';
import { PrivacyPolicy } from './privacy-policy/privacy-policy';
import { LegalNotice } from './legal-notice/legal-notice';

export const routes: Routes = [
  {
    path: '',
    component: Shell,
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'summary', pathMatch: 'full' },
      { path: 'summary', component: Summary },
      { path: 'add-task', component: AddTask },
      { path: 'board', component: Board },
      { path: 'contacts', component: Contact },
      { path: 'help', component: Help },
      { path: 'privacy-policy', component: PrivacyPolicy, data: { isPublic: true } },
      { path: 'legal-notice', component: LegalNotice, data: { isPublic: true } },
    ],
  },
  { path: 'login', component: Login, canActivate: [guestOnlyGuard] },
  { path: 'sign-up', component: SignUp, canActivate: [guestOnlyGuard] },
  { path: '**', redirectTo: '' },
];
