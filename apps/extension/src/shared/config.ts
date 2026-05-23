// API Configuration
const ENV = {
  development: 'http://localhost:3000/api/v1',
  production: 'https://api.aiwebcompanion.com/api/v1',
};

const CURRENT_ENV: keyof typeof ENV = 'development';
export const API_BASE_URL = ENV[CURRENT_ENV];

// Supabase Configuration
export const SUPABASE_URL = 'https://lmgcroblckqwkmtbdwbf.supabase.co';
export const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxtZ2Nyb2JsY2txd2ttdGJkd2JmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAwMTM0MTcsImV4cCI6MjA4NTU4OTQxN30.olIxtxwT2R19FB9zf0pW1g6930Q296bJmzuvGOqNzyU';
