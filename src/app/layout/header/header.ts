import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Auth } from '../../services/auth';
import { UserMenu } from '../user-menu/user-menu';

@Component({
  imports: [RouterLink, RouterLinkActive, UserMenu],
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  protected readonly isLoggedIn = inject(Auth).isLoggedIn;
}
