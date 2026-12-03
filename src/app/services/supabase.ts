import { Service } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CONFIG } from '../../environments/environment';

@Service()
export class Supabase {
  readonly client: SupabaseClient = createClient(
    SUPABASE_CONFIG.url,
    SUPABASE_CONFIG.publishableKey
  );
}
