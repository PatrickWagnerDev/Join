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

const SIGN_UP_VALUES = {
  name: 'Zoe Weber', email: 'zoe.weber@join-demo.test', password: 'abc123', confirmedPassword: 'abc', isPrivacyAccepted: true,
};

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
  return harness.routeDebugElement!.query(By.directive(TaskForm)).componentInstance;
}

describe('Drafts', () => {
  it('restores the sign up after the privacy policy', async () => {
    const HARNESS = await setupRouter();
    (await HARNESS.navigateByUrl('/sign-up', SignUp)).signUpModel.set(SIGN_UP_VALUES);
    await HARNESS.navigateByUrl('/privacy-policy');
    const SIGN_UP_PAGE = await HARNESS.navigateByUrl('/sign-up', SignUp);
    expect(SIGN_UP_PAGE.signUpModel()).toEqual(SIGN_UP_VALUES);
  });

  it('restores the login after the privacy policy', async () => {
    const HARNESS = await setupRouter();
    const LOGIN_VALUES = { email: 'zoe.weber@join-demo.test', password: 'abc123' };
    (await HARNESS.navigateByUrl('/login', Login)).loginModel.set(LOGIN_VALUES);
    await HARNESS.navigateByUrl('/privacy-policy');
    expect((await HARNESS.navigateByUrl('/login', Login)).loginModel()).toEqual(LOGIN_VALUES);
  });

  it('restores the new task after the privacy policy', async () => {
    const HARNESS = await setupRouter();
    await HARNESS.navigateByUrl('/add-task?status=in-progress', AddTask);
    findTaskForm(HARNESS).taskModel.update((taskModel) => ({
      ...taskModel, title: 'Plan', priority: 'urgent', subtasks: [{ title: 'Step', done: false }],
    }));
    const TYPED_VALUES = findTaskForm(HARNESS).taskModel();
    await HARNESS.navigateByUrl('/privacy-policy');
    await HARNESS.navigateByUrl('/add-task?status=in-progress', AddTask);
    expect(findTaskForm(HARNESS).taskModel()).toEqual(TYPED_VALUES);
  });

  it('forgets the input when another page follows the privacy policy', async () => {
    const HARNESS = await setupRouter();
    (await HARNESS.navigateByUrl('/sign-up', SignUp)).signUpModel.set(SIGN_UP_VALUES);
    await HARNESS.navigateByUrl('/privacy-policy');
    await HARNESS.navigateByUrl('/login');
    expect((await HARNESS.navigateByUrl('/sign-up', SignUp)).signUpModel().name).toBe('');
  });

  it('does not keep the input when the form is left for another page', async () => {
    const HARNESS = await setupRouter();
    (await HARNESS.navigateByUrl('/sign-up', SignUp)).signUpModel.set(SIGN_UP_VALUES);
    await HARNESS.navigateByUrl('/login');
    expect((await HARNESS.navigateByUrl('/sign-up', SignUp)).signUpModel().password).toBe('');
  });
});
