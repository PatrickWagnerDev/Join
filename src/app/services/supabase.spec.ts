import { TestBed } from '@angular/core/testing';
import { Supabase } from './supabase';

describe('Supabase', () => {
  it('creates one shared database client', () => {
    const DATABASE_SERVICE = TestBed.inject(Supabase);
    expect(typeof DATABASE_SERVICE.client.from).toBe('function');
    expect(TestBed.inject(Supabase).client).toBe(DATABASE_SERVICE.client);
  });
});
