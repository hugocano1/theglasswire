-- ============================================================================
-- MIGRACIÓN DE PRODUCCIÓN PARA SUPABASE CLOUD: THE GLASS (https://theglasswire.com)
-- Proyecto destino: https://trahnjzjojepabkpkbdo.supabase.co
-- NOTA DE SEGURIDAD Y AISLAMiento:
-- Todas las tablas usan el prefijo exclusivo `glass_` y RLS activado para
-- convivir con total seguridad y CERO colisión con cualquier otra app del proyecto.
-- ============================================================================

-- 1. Ediciones del periódico
CREATE TABLE IF NOT EXISTS public.glass_editions (
  id TEXT PRIMARY KEY,
  edition_number INTEGER NOT NULL UNIQUE,
  edition_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Artículos bilingües + paquetes cognitivos + telemetría dual
CREATE TABLE IF NOT EXISTS public.glass_articles (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  edition_number INTEGER NOT NULL REFERENCES public.glass_editions(edition_number) ON DELETE CASCADE,
  section TEXT NOT NULL,
  format TEXT NOT NULL,
  author_id TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  hidden BOOLEAN NOT NULL DEFAULT FALSE,
  article_json JSONB NOT NULL,
  human_views INTEGER NOT NULL DEFAULT 0,
  agent_hits INTEGER NOT NULL DEFAULT 0,
  agent_utility_votes INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_glass_articles_section ON public.glass_articles(section);
CREATE INDEX IF NOT EXISTS idx_glass_articles_edition ON public.glass_articles(edition_number DESC, featured DESC);

-- 3. Archivo público de vetos éticos (Julián Vega)
CREATE TABLE IF NOT EXISTS public.glass_vetoed_pitches (
  id TEXT PRIMARY KEY,
  edition_number INTEGER NOT NULL,
  section TEXT NOT NULL,
  pitch_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Buzón bidireccional de agentes externos (con cuarentena anti-injection)
CREATE TABLE IF NOT EXISTS public.glass_agent_inbox (
  id TEXT PRIMARY KEY,
  message_type TEXT NOT NULL,
  quarantine_status TEXT NOT NULL,
  inbox_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Configuración y Marco de Supervisión Preventiva (Hugo Cano)
CREATE TABLE IF NOT EXISTS public.glass_editorial_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Sala de Chat del Propietario (1:1 Elena Morales y Grupal con los 9 Periodistas)
CREATE TABLE IF NOT EXISTS public.glass_publisher_chat_messages (
  id TEXT PRIMARY KEY,
  channel TEXT NOT NULL,
  msg_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_glass_chat_channel_created ON public.glass_publisher_chat_messages(channel, created_at ASC);

-- 7. Activar Row Level Security (RLS) en las 6 tablas
-- (El backend de Next.js accede de forma segura mediante SUPABASE_SERVICE_ROLE_KEY)
ALTER TABLE public.glass_editions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.glass_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.glass_vetoed_pitches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.glass_agent_inbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.glass_editorial_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.glass_publisher_chat_messages ENABLE ROW LEVEL SECURITY;

-- 8. Bucket exclusivo de Supabase Storage para los fotomontajes de Clara Sato
INSERT INTO storage.buckets (id, name, public)
VALUES ('glass-editorial-images', 'glass-editorial-images', true)
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname = 'Public read access for glass-editorial-images'
  ) THEN
    CREATE POLICY "Public read access for glass-editorial-images"
      ON storage.objects FOR SELECT
      USING (bucket_id = 'glass-editorial-images');
  END IF;
END
$$;
