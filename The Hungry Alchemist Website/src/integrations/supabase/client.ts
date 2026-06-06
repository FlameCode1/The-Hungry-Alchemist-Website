import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://yhiihdxfgutmyfadqwmy.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InloaWloZHhmZ3V0bXlmYWRxd215Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk2ODMwODUsImV4cCI6MjA5NTI1OTA4NX0.IKPNwOlKItFMF9MgfdJdVK8zYbmXuJBbiCU50Qx2wMA";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storage: typeof window !== "undefined" ? window.localStorage : undefined,
  },
});
