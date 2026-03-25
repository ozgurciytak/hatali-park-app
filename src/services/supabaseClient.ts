import { createClient } from '@supabase/supabase-js';

// NOT: Bu değerler gerçek bir projede çevre değişkenlerinden (env) alınmalıdır.
const SUPABASE_URL = 'https://dsnsxdutntllcvcproki.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRzbnN4ZHV0bnRsbGN2Y3Byb2tpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0MjUwMzMsImV4cCI6MjA4OTAwMTAzM30.A7ALc0GK57Du4NzdCLbel24STS07YdN2QMtDqZn4PQI';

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
