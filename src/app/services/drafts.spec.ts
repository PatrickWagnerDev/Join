import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Login } from '../auth/login/login';
import { SignUp } from '../auth/sign-up/sign-up';
import { AddTask } from '../task/add-task/add-task';
import { TaskForm } from '../task/task-form/task-form';
import { Auth } from './auth';
import { Contacts } from './contacts';
import { Tasks } from './tasks';

@Component({ selector: 'app-empty', template: '' })
class Empty {}

/**
 * Creates a router with the real form pages and mocked services.
 * @returns The harness to open pages.
 */
async function setupRouter(): Promise<RouterTestingHarness> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: 'login', component: Login }, { path: 'sign-up', component: SignUp },
        { path: 'add-task', component: AddTask }, { path: '**', component: Empty },
      ]),
      { provide: Auth, useValue: {} },
      { provide: Tasks, useValue: { loadTasks: vi.fn() } },
      { provide: Contacts, useValue: { allContacts: signal([]), loadContacts: vi.fn() } },
    ],
  });
  return RouterTestingHarness.create();
}

/**
 * Finds the task form of the open page.
 * @param harness - Harness with the open add task page.
 * @returns The task form.
 */
function findTaskForm(harness: RouterTestingHarness): TaskForm {
  const FORM_ELEMENT = harness.routeDebugElement?.query(By.directive(TaskForm));
  if (!FORM_ELEMENT) throw new Error('Task form not found');
  return FORM_ELEMENT.componentInstance;
}

/**
 * Opens the add task page and types a title.
 * @param harness - Harness of the router.
 */
async function typeTask(harness: RouterTestingHarness): Promise<void> {
  await harness.navigateByUrl('/add-task', AddTask);
  findTaskForm(harness).taskModel.update((taskModel) => ({
    ...taskModel, title: 'Plan', priority: 'urgent', subtasks: [{ title: 'Step', done: false }],
  }));
}

describe('Drafts', () => {
  it('restores the new task after the privacy policy', async () => {
    const HARNESS = await setupRouter();
    await typeTask(HARNESS);
    const TYPED_VALUES = findTaskForm(HARNESS).taskModel();
    await HARNESS.navigateByUrl('/privacy-policy');
    await HARNESS.navigateByUrl('/add-task', AddTask);
    expect(findTaskForm(HARNESS).taskModel()).toEqual(TYPED_VALUES);
  });

  it('restores the new task after switching between the legal pages', async () => {
    const HARNESS = await setupRouter();
    await typeTask(HARNESS);
    const TYPED_VALUES = findTaskForm(HARNESS).taskModel();
    await HARNESS.navigateByUrl('/privacy-policy');
    await HARNESS.navigateByUrl('/legal-notice');
    await HARNESS.navigateByUrl('/add-task', AddTask);
    expect(findTaskForm(HARNESS).taskModel()).toEqual(TYPED_VALUES);
  });

  it('forgets the input when another page follows the privacy policy', async () => {
    const HARNESS = await setupRouter();
    await typeTask(HARNESS);
    await HARNESS.navigateByUrl('/privacy-policy');
    await HARNESS.navigateByUrl('/board');
    await HARNESS.navigateByUrl('/add-task', AddTask);
    expect(findTaskForm(HARNESS).taskModel().title).toBe('');
  });

  it('does not keep the input when the form is left for another page', async () => {
    const HARNESS = await setupRouter();
    await typeTask(HARNESS);
    await HARNESS.navigateByUrl('/board');
    await HARNESS.navigateByUrl('/add-task', AddTask);
    expect(findTaskForm(HARNESS).taskModel().title).toBe('');
  });

  it('never keeps the input of the login', async () => {
    const HARNESS = await setupRouter();
    (await HARNESS.navigateByUrl('/login', Login)).loginModel.set({ email: 'zoe.weber@join-demo.test', password: 'abc123' });
    await HARNESS.navigateByUrl('/privacy-policy');
    expect((await HARNESS.navigateByUrl('/login', Login)).loginModel()).toEqual({ email: '', password: '' });
  });

  it('never keeps the input of the sign up', async () => {
    const HARNESS = await setupRouter();
    (await HARNESS.navigateByUrl('/sign-up', SignUp)).signUpModel.update((signUpModel) => ({
      ...signUpModel, name: 'Zoe Weber', password: 'abc123',
    }));
    await HARNESS.navigateByUrl('/privacy-policy');
    expect((await HARNESS.navigateByUrl('/sign-up', SignUp)).signUpModel()).toMatchObject({ name: '', password: '' });
  });
});
