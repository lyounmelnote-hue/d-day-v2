'use strict';

const { createClient } = require('@supabase/supabase-js');

let client;

function envStatus() {
  return {
    SUPABASE_URL: Boolean(process.env.SUPABASE_URL),
    SUPABASE_SERVICE_ROLE_KEY: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    ADMIN_SECRET: Boolean(process.env.ADMIN_SECRET)
  };
}

function getSupabase() {
  const status = envStatus();
  const missing = Object.entries(status).filter(([, ok]) => !ok).map(([name]) => name);
  if (missing.length) {
    const error = new Error(`환경변수 누락: ${missing.join(', ')}`);
    error.code = 'MISSING_ENV';
    error.missing = missing;
    throw error;
  }

  if (!client) {
    client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      },
      global: {
        headers: { 'X-Client-Info': 'paper-dday-widget-v2' }
      }
    });
  }
  return client;
}

module.exports = { getSupabase, envStatus };
