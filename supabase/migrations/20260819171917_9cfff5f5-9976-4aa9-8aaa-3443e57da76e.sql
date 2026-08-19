
-- ENUMS
CREATE TYPE public.app_role AS ENUM ('owner','super_admin','admin','sales_manager','sales_rep','ai_operator','support','finance','viewer');
CREATE TYPE public.lead_stage AS ENUM ('discovered','researching','qualified','contacted','engaged','opportunity','quoted','won','lost','disqualified','suppressed');
CREATE TYPE public.validation_level AS ENUM ('dv','ov','ev','code_signing');
CREATE TYPE public.quote_status AS ENUM ('draft','sent','viewed','accepted','rejected','expired','converted');
CREATE TYPE public.order_status AS ENUM ('pending','awaiting_payment','paid','provisioning','issued','active','failed','cancelled','refunded');
CREATE TYPE public.channel AS ENUM ('email','chat','voice','sms','whatsapp','human');

-- UTILS
CREATE OR REPLACE FUNCTION public.update_updated_at_column() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql SET search_path = public;

-- PROFILES
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  avatar_url text,
  phone text,
  locale text NOT NULL DEFAULT 'en',
  timezone text NOT NULL DEFAULT 'UTC',
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id);
$$;

CREATE OR REPLACE FUNCTION public.is_admin(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id
    AND role IN ('owner','super_admin','admin'));
$$;

CREATE POLICY "profiles self read" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "profiles self write" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY "profiles self insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "roles self read" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin(auth.uid()));

-- first user becomes owner
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
  IF NOT EXISTS (SELECT 1 FROM public.user_roles) THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'owner');
  END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- SETTINGS
CREATE TABLE public.settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.settings TO authenticated;
GRANT ALL ON public.settings TO service_role;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "settings staff read" ON public.settings FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "settings admin write" ON public.settings FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

INSERT INTO public.settings (key, value) VALUES
  ('app', '{"mode":"development","company_name":"GlobalSSLWeb","default_currency":"USD","setup_complete":false}'),
  ('kill_switch', '{"enabled":true,"reason":"Default safe state - AI outbound disabled until activated"}'),
  ('pricing', '{"min_margin_percent":15,"max_ai_discount_percent":10,"tax_percent":0,"quantity_tiers":[{"min":5,"discount":5},{"min":20,"discount":10},{"min":50,"discount":15}]}'),
  ('compliance', '{"calling_hours_start":9,"calling_hours_end":18,"respect_timezone":true,"max_emails_per_contact_per_week":2,"require_consent_regions":["EU","UK","CA"]}'),
  ('ai', '{"model":"google/gemini-3.7-flash","temperature":0.3,"languages":["en","hi","gu","es","fr","de","ar","pt","bn","mr","ta","te","kn","ml"]}');

-- INTEGRATIONS
CREATE TABLE public.integrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_key text NOT NULL UNIQUE,
  category text NOT NULL,
  display_name text NOT NULL,
  status text NOT NULL DEFAULT 'not_configured',
  mode text NOT NULL DEFAULT 'mock',
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_test_at timestamptz,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.integrations TO authenticated;
GRANT ALL ON public.integrations TO service_role;
ALTER TABLE public.integrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "integrations staff read" ON public.integrations FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "integrations admin write" ON public.integrations FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

INSERT INTO public.integrations (provider_key, category, display_name, status, mode) VALUES
 ('ai_lovable','ai','Lovable AI Gateway','connected','live'),
 ('search','search','Web Search Provider','not_configured','mock'),
 ('lead_data','lead','Lead Data Provider','not_configured','mock'),
 ('domain','domain','Domain Intelligence','connected','live'),
 ('ssl','ssl','SSL / Certificate Intelligence','connected','live'),
 ('email','email','Transactional Email','not_configured','mock'),
 ('voice','voice','Voice Telephony','not_configured','mock'),
 ('sms','sms','SMS Provider','not_configured','mock'),
 ('whatsapp','whatsapp','WhatsApp Business','not_configured','mock'),
 ('payment','payment','Payment Provider','not_configured','mock'),
 ('analytics','analytics','Analytics','not_configured','mock');

-- SUPPLIERS / BRANDS / PRODUCTS
CREATE TABLE public.suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  website text, contact_email text, country text,
  api_provider text, api_configured boolean NOT NULL DEFAULT false,
  supports_ordering boolean NOT NULL DEFAULT false,
  supports_renewal boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'active',
  notes text, is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE, slug text NOT NULL UNIQUE,
  logo_url text, description text, warranty_usd numeric,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  brand_id uuid REFERENCES public.brands(id) ON DELETE SET NULL,
  supplier_id uuid REFERENCES public.suppliers(id) ON DELETE SET NULL,
  category text NOT NULL DEFAULT 'ssl',
  validation public.validation_level NOT NULL DEFAULT 'dv',
  domain_type text NOT NULL DEFAULT 'single',
  is_wildcard boolean NOT NULL DEFAULT false,
  is_multi_domain boolean NOT NULL DEFAULT false,
  max_domains int NOT NULL DEFAULT 1,
  validity_months int NOT NULL DEFAULT 12,
  issuance_time text,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  requirements jsonb NOT NULL DEFAULT '[]'::jsonb,
  supplier_cost numeric,
  retail_price numeric NOT NULL DEFAULT 0,
  reseller_price numeric,
  currency text NOT NULL DEFAULT 'USD',
  status text NOT NULL DEFAULT 'active',
  description text,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_products_validation ON public.products(validation);
CREATE TABLE public.product_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  tier text NOT NULL DEFAULT 'retail',
  currency text NOT NULL DEFAULT 'USD',
  price numeric NOT NULL,
  min_quantity int NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, tier, currency, min_quantity)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.suppliers, public.brands, public.products, public.product_prices TO authenticated;
GRANT SELECT ON public.brands, public.products, public.product_prices TO anon;
GRANT ALL ON public.suppliers, public.brands, public.products, public.product_prices TO service_role;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_prices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "suppliers staff read" ON public.suppliers FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "suppliers admin write" ON public.suppliers FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "brands public read" ON public.brands FOR SELECT TO anon, authenticated USING (status = 'active' OR public.is_staff(auth.uid()));
CREATE POLICY "brands admin write" ON public.brands FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "products public read" ON public.products FOR SELECT TO anon, authenticated USING (status = 'active' OR public.is_staff(auth.uid()));
CREATE POLICY "products admin write" ON public.products FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "prices public read" ON public.product_prices FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "prices admin write" ON public.product_prices FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- CRM
CREATE TABLE public.companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  legal_name text,
  website text,
  domain text,
  country text, region text, city text,
  industry text, company_size text, description text,
  revenue_estimate text,
  domain_count int, certificate_count int,
  technology_signals jsonb NOT NULL DEFAULT '[]'::jsonb,
  source text, source_url text,
  score int,
  notes text,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (domain)
);
CREATE TABLE public.contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES public.companies(id) ON DELETE CASCADE,
  first_name text, last_name text, title text, department text,
  email text, phone text, public_profile_url text,
  language text NOT NULL DEFAULT 'en',
  timezone text,
  source text, confidence numeric,
  verification_status text NOT NULL DEFAULT 'unverified',
  contact_status text NOT NULL DEFAULT 'new',
  unsubscribed boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX idx_contacts_email ON public.contacts(lower(email)) WHERE email IS NOT NULL;
CREATE TABLE public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES public.companies(id) ON DELETE CASCADE,
  contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
  source text, source_url text,
  score int NOT NULL DEFAULT 0,
  score_explanation jsonb NOT NULL DEFAULT '{}'::jsonb,
  stage public.lead_stage NOT NULL DEFAULT 'discovered',
  status text NOT NULL DEFAULT 'open',
  opportunity text,
  estimated_value numeric,
  currency text NOT NULL DEFAULT 'USD',
  recommended_product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  ai_reasoning text,
  confidence numeric,
  compliance_status text NOT NULL DEFAULT 'unknown',
  next_action text, next_action_at timestamptz,
  owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_leads_stage ON public.leads(stage);
CREATE INDEX idx_leads_score ON public.leads(score DESC);
CREATE TABLE public.opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid REFERENCES public.leads(id) ON DELETE CASCADE,
  company_id uuid REFERENCES public.companies(id) ON DELETE CASCADE,
  name text NOT NULL,
  products jsonb NOT NULL DEFAULT '[]'::jsonb,
  quantity int NOT NULL DEFAULT 1,
  value numeric NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  probability int NOT NULL DEFAULT 10,
  stage text NOT NULL DEFAULT 'discovery',
  expected_close date,
  owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  notes text,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.domains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES public.companies(id) ON DELETE CASCADE,
  hostname text NOT NULL,
  https_enabled boolean,
  http_status int,
  dns_info jsonb NOT NULL DEFAULT '{}'::jsonb,
  technology_signals jsonb NOT NULL DEFAULT '[]'::jsonb,
  last_checked_at timestamptz,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (hostname)
);
CREATE TABLE public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES public.companies(id) ON DELETE CASCADE,
  domain_id uuid REFERENCES public.domains(id) ON DELETE CASCADE,
  order_id uuid,
  hostname text NOT NULL,
  issuer text, subject text,
  sans jsonb NOT NULL DEFAULT '[]'::jsonb,
  valid_from timestamptz, valid_to timestamptz,
  is_wildcard boolean NOT NULL DEFAULT false,
  is_multi_domain boolean NOT NULL DEFAULT false,
  cert_type text, tls_version text,
  renewal_opportunity boolean NOT NULL DEFAULT false,
  confidence numeric, checked_at timestamptz NOT NULL DEFAULT now(),
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_cert_valid_to ON public.certificates(valid_to);
CREATE TABLE public.research_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES public.companies(id) ON DELETE CASCADE,
  lead_id uuid REFERENCES public.leads(id) ON DELETE CASCADE,
  agent text NOT NULL,
  verified_facts jsonb NOT NULL DEFAULT '[]'::jsonb,
  inferences jsonb NOT NULL DEFAULT '[]'::jsonb,
  unknowns jsonb NOT NULL DEFAULT '[]'::jsonb,
  summary text,
  recommended_products jsonb NOT NULL DEFAULT '[]'::jsonb,
  recommended_approach text,
  estimated_value numeric,
  confidence numeric,
  model text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.companies, public.contacts, public.leads, public.opportunities, public.domains, public.certificates, public.research_reports TO authenticated;
GRANT ALL ON public.companies, public.contacts, public.leads, public.opportunities, public.domains, public.certificates, public.research_reports TO service_role;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "companies staff" ON public.companies FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "contacts staff" ON public.contacts FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "leads staff" ON public.leads FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "opps staff" ON public.opportunities FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "domains staff" ON public.domains FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "certs staff" ON public.certificates FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "research staff" ON public.research_reports FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- CUSTOMERS / QUOTES / ORDERS
CREATE TABLE public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  company_id uuid REFERENCES public.companies(id) ON DELETE SET NULL,
  name text NOT NULL,
  email text NOT NULL,
  phone text, country text, language text NOT NULL DEFAULT 'en',
  currency text NOT NULL DEFAULT 'USD',
  is_reseller boolean NOT NULL DEFAULT false,
  lifetime_value numeric NOT NULL DEFAULT 0,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_number text NOT NULL UNIQUE,
  lead_id uuid REFERENCES public.leads(id) ON DELETE SET NULL,
  company_id uuid REFERENCES public.companies(id) ON DELETE SET NULL,
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  contact_email text,
  currency text NOT NULL DEFAULT 'USD',
  subtotal numeric NOT NULL DEFAULT 0,
  discount numeric NOT NULL DEFAULT 0,
  tax numeric NOT NULL DEFAULT 0,
  total numeric NOT NULL DEFAULT 0,
  margin_percent numeric,
  valid_until date,
  terms text,
  status public.quote_status NOT NULL DEFAULT 'draft',
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_by_agent text,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.quote_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id uuid NOT NULL REFERENCES public.quotes(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  quantity int NOT NULL DEFAULT 1,
  term_months int NOT NULL DEFAULT 12,
  unit_price numeric NOT NULL DEFAULT 0,
  discount numeric NOT NULL DEFAULT 0,
  line_total numeric NOT NULL DEFAULT 0
);
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE,
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  quote_id uuid REFERENCES public.quotes(id) ON DELETE SET NULL,
  currency text NOT NULL DEFAULT 'USD',
  subtotal numeric NOT NULL DEFAULT 0,
  tax numeric NOT NULL DEFAULT 0,
  total numeric NOT NULL DEFAULT 0,
  status public.order_status NOT NULL DEFAULT 'pending',
  payment_status text NOT NULL DEFAULT 'unpaid',
  provisioning_status text NOT NULL DEFAULT 'not_started',
  supplier_id uuid REFERENCES public.suppliers(id) ON DELETE SET NULL,
  idempotency_key text UNIQUE,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  hostname text,
  quantity int NOT NULL DEFAULT 1,
  term_months int NOT NULL DEFAULT 12,
  unit_price numeric NOT NULL DEFAULT 0,
  line_total numeric NOT NULL DEFAULT 0
);
CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE,
  provider text NOT NULL DEFAULT 'mock',
  provider_ref text,
  amount numeric NOT NULL,
  currency text NOT NULL DEFAULT 'USD',
  status text NOT NULL DEFAULT 'created',
  raw jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, provider_ref)
);
CREATE TABLE public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number text NOT NULL UNIQUE,
  order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE,
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  amount numeric NOT NULL,
  currency text NOT NULL DEFAULT 'USD',
  status text NOT NULL DEFAULT 'issued',
  issued_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.renewals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES public.customers(id) ON DELETE CASCADE,
  certificate_id uuid REFERENCES public.certificates(id) ON DELETE SET NULL,
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  hostname text,
  expires_at timestamptz NOT NULL,
  stage text NOT NULL DEFAULT 'scheduled',
  last_notified_at timestamptz,
  notified_windows jsonb NOT NULL DEFAULT '[]'::jsonb,
  quote_id uuid REFERENCES public.quotes(id) ON DELETE SET NULL,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.resellers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES public.customers(id) ON DELETE CASCADE,
  company_id uuid REFERENCES public.companies(id) ON DELETE SET NULL,
  tier text NOT NULL DEFAULT 'bronze',
  discount_percent numeric NOT NULL DEFAULT 10,
  status text NOT NULL DEFAULT 'pending',
  monthly_volume_estimate int,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customers, public.quotes, public.quote_items, public.orders, public.order_items, public.payments, public.invoices, public.renewals, public.resellers TO authenticated;
GRANT ALL ON public.customers, public.quotes, public.quote_items, public.orders, public.order_items, public.payments, public.invoices, public.renewals, public.resellers TO service_role;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.renewals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resellers ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.owns_customer(_customer_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.customers c WHERE c.id = _customer_id AND c.user_id = auth.uid());
$$;

CREATE POLICY "customers staff" ON public.customers FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "customers self read" ON public.customers FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "customers self update" ON public.customers FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "quotes staff" ON public.quotes FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "quotes self read" ON public.quotes FOR SELECT TO authenticated USING (public.owns_customer(customer_id));
CREATE POLICY "quote items staff" ON public.quote_items FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "quote items self read" ON public.quote_items FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.quotes q WHERE q.id = quote_id AND public.owns_customer(q.customer_id)));
CREATE POLICY "orders staff" ON public.orders FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "orders self read" ON public.orders FOR SELECT TO authenticated USING (public.owns_customer(customer_id));
CREATE POLICY "order items staff" ON public.order_items FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "order items self read" ON public.order_items FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND public.owns_customer(o.customer_id)));
CREATE POLICY "payments staff" ON public.payments FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "invoices staff" ON public.invoices FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "invoices self read" ON public.invoices FOR SELECT TO authenticated USING (public.owns_customer(customer_id));
CREATE POLICY "renewals staff" ON public.renewals FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "renewals self read" ON public.renewals FOR SELECT TO authenticated USING (public.owns_customer(customer_id));
CREATE POLICY "resellers staff" ON public.resellers FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "resellers self read" ON public.resellers FOR SELECT TO authenticated USING (public.owns_customer(customer_id));

-- CONVERSATIONS / MESSAGES / VOICE / EMAIL
CREATE TABLE public.conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  channel public.channel NOT NULL DEFAULT 'chat',
  lead_id uuid REFERENCES public.leads(id) ON DELETE SET NULL,
  contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
  company_id uuid REFERENCES public.companies(id) ON DELETE SET NULL,
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  visitor_token text,
  language text NOT NULL DEFAULT 'en',
  subject text,
  status text NOT NULL DEFAULT 'open',
  ai_summary text,
  next_action text,
  handoff_requested boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_conv_visitor ON public.conversations(visitor_token);
CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  role text NOT NULL,
  content text NOT NULL,
  language text,
  agent text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_messages_conv ON public.messages(conversation_id, created_at);
CREATE TABLE public.emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid REFERENCES public.conversations(id) ON DELETE SET NULL,
  lead_id uuid REFERENCES public.leads(id) ON DELETE SET NULL,
  contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
  direction text NOT NULL DEFAULT 'outbound',
  to_email text, from_email text, subject text, body text,
  status text NOT NULL DEFAULT 'draft',
  provider text NOT NULL DEFAULT 'mock',
  provider_ref text,
  error text,
  thread_key text,
  idempotency_key text UNIQUE,
  sent_at timestamptz,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.voice_calls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid REFERENCES public.conversations(id) ON DELETE SET NULL,
  lead_id uuid REFERENCES public.leads(id) ON DELETE SET NULL,
  contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
  direction text NOT NULL DEFAULT 'outbound',
  to_number text, from_number text,
  language text NOT NULL DEFAULT 'en',
  status text NOT NULL DEFAULT 'queued',
  provider text NOT NULL DEFAULT 'mock',
  provider_ref text,
  duration_seconds int,
  summary text,
  outcome text,
  requirements jsonb NOT NULL DEFAULT '{}'::jsonb,
  consent_verified boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  started_at timestamptz, ended_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.voice_transcripts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  call_id uuid NOT NULL REFERENCES public.voice_calls(id) ON DELETE CASCADE,
  speaker text NOT NULL,
  text text NOT NULL,
  language text,
  at_second int,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.conversations, public.messages, public.emails, public.voice_calls, public.voice_transcripts TO authenticated;
GRANT ALL ON public.conversations, public.messages, public.emails, public.voice_calls, public.voice_transcripts TO service_role;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voice_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voice_transcripts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "conv staff" ON public.conversations FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "msg staff" ON public.messages FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "email staff" ON public.emails FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "voice staff" ON public.voice_calls FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "transcript staff" ON public.voice_transcripts FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- CAMPAIGNS / SEQUENCES / TASKS / NOTIFICATIONS
CREATE TABLE public.campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  channel public.channel NOT NULL DEFAULT 'email',
  target_criteria jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'draft',
  language text NOT NULL DEFAULT 'en',
  stats jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.sequence_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  step_order int NOT NULL,
  delay_hours int NOT NULL DEFAULT 72,
  channel public.channel NOT NULL DEFAULT 'email',
  template text,
  stop_on_reply boolean NOT NULL DEFAULT true,
  UNIQUE (campaign_id, step_order)
);
CREATE TABLE public.follow_ups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid REFERENCES public.leads(id) ON DELETE CASCADE,
  campaign_id uuid REFERENCES public.campaigns(id) ON DELETE SET NULL,
  step_order int NOT NULL DEFAULT 1,
  channel public.channel NOT NULL DEFAULT 'email',
  scheduled_for timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'scheduled',
  idempotency_key text UNIQUE,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  lead_id uuid REFERENCES public.leads(id) ON DELETE CASCADE,
  owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  assigned_agent text,
  priority text NOT NULL DEFAULT 'normal',
  due_at timestamptz,
  status text NOT NULL DEFAULT 'open',
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  kind text NOT NULL,
  title text NOT NULL,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.campaigns, public.sequence_steps, public.follow_ups, public.tasks, public.notifications TO authenticated;
GRANT ALL ON public.campaigns, public.sequence_steps, public.follow_ups, public.tasks, public.notifications TO service_role;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sequence_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "campaigns staff" ON public.campaigns FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "steps staff" ON public.sequence_steps FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "followups staff" ON public.follow_ups FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "tasks staff" ON public.tasks FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "notif own" ON public.notifications FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- AI / COMPLIANCE / AUDIT / JOBS / HEALTH
CREATE TABLE public.agent_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent text NOT NULL,
  action text NOT NULL,
  lead_id uuid REFERENCES public.leads(id) ON DELETE SET NULL,
  company_id uuid REFERENCES public.companies(id) ON DELETE SET NULL,
  conversation_id uuid REFERENCES public.conversations(id) ON DELETE SET NULL,
  input jsonb NOT NULL DEFAULT '{}'::jsonb,
  output jsonb NOT NULL DEFAULT '{}'::jsonb,
  tools_used jsonb NOT NULL DEFAULT '[]'::jsonb,
  decision text,
  confidence numeric,
  status text NOT NULL DEFAULT 'success',
  error text,
  model text,
  duration_ms int,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_agent_runs_created ON public.agent_runs(created_at DESC);
CREATE TABLE public.agent_memory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scope text NOT NULL,
  scope_id uuid,
  key text NOT NULL,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (scope, scope_id, key)
);
CREATE TABLE public.ai_prompts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL,
  version int NOT NULL DEFAULT 1,
  content text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (key, version)
);
CREATE TABLE public.suppression_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  value text NOT NULL,
  kind text NOT NULL DEFAULT 'email',
  reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (kind, value)
);
CREATE TABLE public.consent_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid REFERENCES public.contacts(id) ON DELETE CASCADE,
  channel public.channel NOT NULL,
  granted boolean NOT NULL DEFAULT false,
  basis text,
  evidence text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid,
  actor_type text NOT NULL DEFAULT 'user',
  action text NOT NULL,
  entity text,
  entity_id uuid,
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_created ON public.audit_log(created_at DESC);
CREATE TABLE public.jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'queued',
  attempts int NOT NULL DEFAULT 0,
  max_attempts int NOT NULL DEFAULT 3,
  run_after timestamptz NOT NULL DEFAULT now(),
  last_error text,
  idempotency_key text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_jobs_status ON public.jobs(status, run_after);
CREATE TABLE public.system_health (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  component text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'not_configured',
  detail text,
  checked_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.rate_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket text NOT NULL,
  window_start timestamptz NOT NULL,
  count int NOT NULL DEFAULT 0,
  UNIQUE (bucket, window_start)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agent_runs, public.agent_memory, public.ai_prompts, public.suppression_entries, public.consent_records, public.audit_log, public.jobs, public.system_health, public.rate_limits TO authenticated;
GRANT ALL ON public.agent_runs, public.agent_memory, public.ai_prompts, public.suppression_entries, public.consent_records, public.audit_log, public.jobs, public.system_health, public.rate_limits TO service_role;
ALTER TABLE public.agent_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_memory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppression_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_health ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "agent runs staff" ON public.agent_runs FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "memory staff" ON public.agent_memory FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "prompts staff read" ON public.ai_prompts FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "prompts admin write" ON public.ai_prompts FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "suppression staff" ON public.suppression_entries FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "consent staff" ON public.consent_records FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "audit staff read" ON public.audit_log FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "jobs staff" ON public.jobs FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "health staff read" ON public.system_health FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "ratelimits staff" ON public.rate_limits FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

INSERT INTO public.system_health (component, status, detail) VALUES
 ('database','healthy','Lovable Cloud Postgres'),
 ('ai','healthy','Lovable AI Gateway'),
 ('email','not_configured','No email provider connected - mock mode'),
 ('search','not_configured','No search provider connected - mock mode'),
 ('domain','healthy','Public HTTPS/DNS probing available'),
 ('ssl','healthy','Public certificate inspection available'),
 ('voice','not_configured','No telephony provider connected - mock mode'),
 ('payment','not_configured','No payment provider connected - sandbox mode'),
 ('queue','healthy','Database-backed job queue'),
 ('storage','healthy','Lovable Cloud storage');

-- updated_at triggers
DO $$ DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['profiles','suppliers','products','companies','contacts','leads','opportunities','customers','quotes','orders','renewals','conversations','campaigns','tasks','jobs']
  LOOP
    EXECUTE format('CREATE TRIGGER trg_%1$s_updated BEFORE UPDATE ON public.%1$s FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column()', t);
  END LOOP;
END $$;
