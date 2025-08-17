// Конфигурация Supabase
// Для локальной разработки использует .env файл
// Для продакшена использует переменные окружения Vercel

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'https://fzxbomgfbyhnfbacgbzd.supabase.co';
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ6eGJvbWdmYnlobmZiYWNnYnpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU0NjUzODYsImV4cCI6MjA3MTA0MTM4Nn0.rwaJipQKZWhVvQrnReHqdGIRPEwX4GG2AuIRIB6obA0';

export const SUPABASE_CONFIG = {
  url: supabaseUrl,
  anonKey: supabaseAnonKey,
};

// Проверка конфигурации
if (!supabaseUrl || supabaseUrl === 'YOUR_SUPABASE_URL') {
  console.warn('⚠️ Supabase URL не настроен. Проверьте переменные окружения.');
}

if (!supabaseAnonKey || supabaseAnonKey === 'YOUR_SUPABASE_ANON_KEY') {
  console.warn('⚠️ Supabase Anon Key не настроен. Проверьте переменные окружения.');
}
