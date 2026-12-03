import { Component } from '@angular/core';
import { ContactList } from './contact-list/contact-list';

@Component({
  imports: [ContactList],
  selector: 'app-contact',
  styleUrl: './contact.scss',
  templateUrl: './contact.html',
})
export class Contact {}
