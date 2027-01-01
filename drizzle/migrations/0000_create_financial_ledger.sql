CREATE TABLE public.financial_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  invoice_ref TEXT,
  provider TEXT NOT NULL CHECK (provider IN ('wave', 'orange_money', 'cash', 'card')),
  amount_fcfa BIGINT NOT NULL CHECK (amount_fcfa > 0),
  fees_fcfa BIGINT NOT NULL DEFAULT 0 CHECK (fees_fcfa >= 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'paid', 'failed', 'cancelled', 'refunded')),
  provider_reference TEXT,
  description TEXT NOT NULL DEFAULT '',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.financial_transactions TO authenticated;
GRANT ALL ON public.financial_transactions TO service_role;
ALTER TABLE public.financial_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their financial transactions"
ON public.financial_transactions FOR SELECT TO authenticated
USING (owner_id = auth.uid());
CREATE POLICY "Users can create their financial transactions"
ON public.financial_transactions FOR INSERT TO authenticated
WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Users can update pending financial transactions"
ON public.financial_transactions FOR UPDATE TO authenticated
USING (owner_id = auth.uid() AND status = 'pending')
WITH CHECK (owner_id = auth.uid() AND status = 'pending');
CREATE INDEX financial_transactions_owner_created_idx ON public.financial_transactions (owner_id, created_at DESC);
CREATE UNIQUE INDEX financial_transactions_provider_reference_idx ON public.financial_transactions (provider, provider_reference) WHERE provider_reference IS NOT NULL;

CREATE TABLE public.billing_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  invoice_number TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  lines JSONB NOT NULL DEFAULT '[]'::jsonb,
  tax_rate NUMERIC(5,2) NOT NULL DEFAULT 0,
  discount_rate NUMERIC(5,2) NOT NULL DEFAULT 0,
  total_fcfa BIGINT NOT NULL DEFAULT 0 CHECK (total_fcfa >= 0),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid', 'cancelled')),
  payment_method TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (owner_id, invoice_number)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.billing_invoices TO authenticated;
GRANT ALL ON public.billing_invoices TO service_role;
ALTER TABLE public.billing_invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their billing invoices"
ON public.billing_invoices FOR ALL TO authenticated
USING (owner_id = auth.uid())
WITH CHECK (owner_id = auth.uid());
CREATE INDEX billing_invoices_owner_date_idx ON public.billing_invoices (owner_id, issue_date DESC);