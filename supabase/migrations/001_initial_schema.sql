-- ============================================================
-- PIXEL MAKER CRM - Esquema inicial
-- Ejecutar en: Supabase SQL Editor
-- ============================================================

-- Enums
CREATE TYPE contact_status AS ENUM ('nuevo', 'contactado', 'calificado', 'ganado', 'perdido');
CREATE TYPE user_role AS ENUM ('admin', 'agente');

-- ============================================================
-- ACCOUNTS (empresas clientes)
-- ============================================================
CREATE TABLE accounts (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  slug       TEXT NOT NULL UNIQUE,
  logo_url   TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- PROFILES (usuarios del sistema)
-- ============================================================
CREATE TABLE profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  email      TEXT NOT NULL,
  full_name  TEXT,
  avatar_url TEXT,
  role       user_role NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- CONTACTS (leads / prospectos)
-- ============================================================
CREATE TABLE contacts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id  UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  assigned_to UUID REFERENCES profiles(id) ON DELETE SET NULL,
  full_name   TEXT NOT NULL,
  email       TEXT,
  phone       TEXT,
  status      contact_status NOT NULL DEFAULT 'nuevo',
  source      TEXT,
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ÍNDICES
-- ============================================================
CREATE INDEX contacts_account_id_idx ON contacts(account_id);
CREATE INDEX contacts_status_idx ON contacts(status);
CREATE INDEX contacts_created_at_idx ON contacts(created_at DESC);
CREATE INDEX profiles_account_id_idx ON profiles(account_id);

-- ============================================================
-- UPDATED_AT automático
-- ============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_accounts_updated_at
  BEFORE UPDATE ON accounts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER set_contacts_updated_at
  BEFORE UPDATE ON contacts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (multi-tenant)
-- ============================================================
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

-- Accounts: solo pueden ver su propia empresa
CREATE POLICY "accounts: read own" ON accounts
  FOR SELECT USING (
    id IN (
      SELECT account_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "accounts: update own" ON accounts
  FOR UPDATE USING (
    id IN (
      SELECT account_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Profiles: solo ven perfiles de su empresa
CREATE POLICY "profiles: read own account" ON profiles
  FOR SELECT USING (
    account_id IN (
      SELECT account_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "profiles: update own" ON profiles
  FOR UPDATE USING (id = auth.uid());

CREATE POLICY "profiles: insert own" ON profiles
  FOR INSERT WITH CHECK (id = auth.uid());

-- Contacts: solo los de su empresa
CREATE POLICY "contacts: read own account" ON contacts
  FOR SELECT USING (
    account_id IN (
      SELECT account_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "contacts: insert own account" ON contacts
  FOR INSERT WITH CHECK (
    account_id IN (
      SELECT account_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "contacts: update own account" ON contacts
  FOR UPDATE USING (
    account_id IN (
      SELECT account_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "contacts: delete own account" ON contacts
  FOR DELETE USING (
    account_id IN (
      SELECT account_id FROM profiles WHERE id = auth.uid()
    )
  );

-- ============================================================
-- TRIGGER: crear account + profile al registrarse
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  new_account_id UUID;
  account_name   TEXT;
  account_slug   TEXT;
BEGIN
  account_name := COALESCE(NEW.raw_user_meta_data->>'account_name', 'Mi Empresa');
  account_slug := COALESCE(NEW.raw_user_meta_data->>'account_slug', gen_random_uuid()::text);

  INSERT INTO accounts (name, slug)
  VALUES (account_name, account_slug)
  RETURNING id INTO new_account_id;

  INSERT INTO profiles (id, account_id, email, full_name, role)
  VALUES (
    NEW.id,
    new_account_id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'admin'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
