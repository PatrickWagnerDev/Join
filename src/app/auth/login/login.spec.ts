import { TestBed } from '@angular/core/testing';
import { Login } from './login';

describe('Login', () => {
  it('renders the login page', () => {
    const LOGIN_FIXTURE = TestBed.createComponent(Login);
    LOGIN_FIXTURE.detectChanges();
    expect(LOGIN_FIXTURE.nativeElement.querySelector('.login-page')).not.toBeNull();
  });
});
