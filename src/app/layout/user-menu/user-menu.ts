import { Component, ElementRef, computed, inject, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';
import { Contacts } from '../../services/contacts';
import { Tasks } from '../../services/tasks';
import { Dropdown } from '../../shared/dropdown';
import { getContactInitials } from '../../shared/contact-initials';

@Component({
  imports: [RouterLink],
  selector: 'app-user-menu',
  templateUrl: './user-menu.html',
  styleUrl: './user-menu.scss',
  host: { '(document:click)': 'closeOnOutsideClick($event)', '(keydown.escape)': 'closeMenuOnEscape($event)' },
})
export class UserMenu extends Dropdown {
  private readonly auth = inject(Auth);
  private readonly contacts = inject(Contacts);
  private readonly tasks = inject(Tasks);
  private readonly router = inject(Router);
  private readonly avatarButton = viewChild.required<ElementRef<HTMLButtonElement>>('avatarButton');
  protected readonly initials = computed(() => getContactInitials(this.auth.currentUser()?.name ?? '') || 'G');

  /** Does nothing, because the menu has no state to reset. */
  protected handleClosed(): void {}

  /**
   * Closes the menu with the escape key and moves the focus back to the avatar.
   * @param keyEvent - Escape key event of the menu.
   */
  protected closeMenuOnEscape(keyEvent: Event): void {
    if (!this.isOpen()) return;
    this.closeListOnEscape(keyEvent);
    this.avatarButton().nativeElement.focus();
  }

  /** Logs out, opens the login page and removes the loaded data from memory. */
  protected async logOut(): Promise<void> {
    this.closeList();
    await this.auth.signOut();
    await this.router.navigate(['/login']);
    this.clearData();
  }

  /** Empties the loaded contacts and tasks, so no data stays after the logout. */
  private clearData(): void {
    this.contacts.selectContact(null);
    this.contacts.allContacts.set([]);
    this.tasks.allTasks.set([]);
  }
}
