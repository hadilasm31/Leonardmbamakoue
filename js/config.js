/* Configuration de la connexion Supabase.
   1. Dans Supabase : Project Settings > API
   2. Copiez "Project URL" et la clé "anon public" ci-dessous.
   La clé anon est faite pour être publique : la sécurité vient des règles (RLS) du fichier 003_policies.sql.
   NE COPIEZ JAMAIS la clé "service_role" ici.
   Laissez les deux champs vides pour garder le mode démonstration (données dans le navigateur). */
window.MB_CONFIG = {
  supabaseUrl: 'https://trrumturwyhgvtuekgdt.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRycnVtdHVyd3loZ3Z0dWVrZ2R0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5NzEyMTEsImV4cCI6MjExMzU0NzIxMX0.eWINhdrTw-IEV55u7AfDotoZDwtY2QYpszeUYc3lNBE',
  emailDomain: 'mbamakoue.app' // les identifiants deviennent identifiant@mbamakoue.app (adresse fictive)
};
window.MB_CLOUD = !!(window.MB_CONFIG.supabaseUrl && window.MB_CONFIG.supabaseAnonKey);
