import { createClient } from '@supabase/supabase-js';

// NOT: Bu değerler gerçek bir projede çevre değişkenlerinden (env) alınmalıdır.
const SUPABASE_URL = 'https://dsnsxdutntllcvcproki.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_MDjRoZ2u0XnHBHC3T7yvhA_Ztw8OyhO';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
  global: {
    headers: {},
  },
});
