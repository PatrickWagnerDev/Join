import { Component, computed, inject, input, output } from '@angular/core';
import { TaskData, TaskStatus } from '../../models/task-data';
import { Contacts } from '../../services/contacts';
import { getContactInitials } from '../../shared/contact-initials';
import { CATEGORY_LABELS } from '../../shared/task-labels';
import { MoveMenu } from '../move-menu/move-menu';

const MAX_VISIBLE_AVATARS = 4;

@Component({
  imports: [MoveMenu],
  selector: 'app-task-card',
  templateUrl: './task-card.html',
  styleUrl: './task-card.scss',
})
export class TaskCard {
  private readonly contactsService = inject(Contacts);
  readonly task = input.required<TaskData>();
  readonly moveRequested = output<TaskStatus>();
  protected readonly categoryLabel = computed(() => CATEGORY_LABELS[this.task().category]);
  protected readonly assignedContacts = computed(() => this.contactsService.allContacts()
    .filter((contact) => this.task().assignedContactIds.includes(contact.id)));
  protected readonly visibleContacts = computed(() => this.assignedContacts().slice(0, MAX_VISIBLE_AVATARS));
  protected readonly hiddenContactCount = computed(() => this.assignedContacts().length - MAX_VISIBLE_AVATARS);
  protected readonly doneSubtaskCount = computed(() =>
    this.task().subtasks.filter((subtask) => subtask.done).length);
  protected readonly progressPercent = computed(() => (this.doneSubtaskCount() / this.task().subtasks.length) * 100);
  protected readonly getContactInitials = getContactInitials;
}
