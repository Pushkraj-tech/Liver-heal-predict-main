import { createClient } from '@supabase/supabase-js';

// Use the same URL and publishable key as the project's client
const SUPABASE_URL = 'https://prxrarpltewenzwmvyex.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InByeHJhcnBsdGV3ZW56d212eWV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU5NzU0OTMsImV4cCI6MjA3MTU1MTQ5M30.av5UvcmwUPi0S56zFAgFjhqPDHFOFE5nAtS3n5lFT-k';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function runTest() {
  console.log('Testing Supabase reachability for', SUPABASE_URL);
  try {
    // Try a safe read from the `profiles` table (limit 1). This may be blocked by RLS/auth, but
    // the result will tell us whether the project endpoint is reachable and responding.
    const res = await supabase.from('profiles').select('id').limit(1);
    console.log('Raw response:', res);

    if (res.error) {
      console.error('Query error (might be auth/RLS):', res.error);
      process.exitCode = 2;
      return;
    }

    console.log('Query succeeded. Data:', res.data);
  } catch (err) {
    console.error('Exception while querying Supabase:', err);
    process.exitCode = 3;
  }
}

runTest();
