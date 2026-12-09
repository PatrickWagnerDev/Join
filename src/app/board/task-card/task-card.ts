import { Component, computed, inject, input } from '@angular/core';
import { TaskCategory, TaskData } from '../../models/task-data';
import { Contacts } from '../../services/contacts';
import { getContactInitials } from '../../shared/contact-initials';

const CATEGORY_LABELS: Record<TaskCategory, string> = {
  'technical-task': 'Technical Task',
  'user-story': 'User Story',
};
const MAX_VISIBLE_AVATARS = 4;

@Component({
  selector: 'app-task-card',
  templateUrl: './task-card.html',
  styleUrl: './task-card.scss',
})
export class TaskCard {
  private readonly contactsService = inject(Contacts);
  readonly task = input.required<TaskData>();
  protected readonly categoryLabel = computed(() => CATEGORY_LABELS[this.task().category]);
  protected readonly assignedContacts = computed(() => this.contactsService.allContacts()
    .filter((contact) => this.task().assignedContactIds.includes(contact.id)));
  protected readonly visibleContacts = computed(() => this.assignedContacts().slice(0, MAX_VISIBLE_AVATARS));
  protected readonly hiddenContactCount = computed(() => this.assignedContacts().length - MAX_VISIBLE_AVATARS);
  protected readonly doneSubtaskCount = computed(() =>
    this.task().subtasks.filter((subtask) => subtask.done).length);
  protected readonly getContactInitials = getContactInitials;
}
