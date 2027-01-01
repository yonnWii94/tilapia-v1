export type PaymentProvider = "wave" | "orange_money" | "cash" | "card";
export type PaymentStatus = "pending" | "processing" | "paid" | "failed" | "cancelled";

export interface FinanceTransaction {
  id: string;
  invoiceRef?: string;
  provider: PaymentProvider;
  amountFCFA: number;
  feesFCFA: number;
  status: PaymentStatus;
  reference?: string;
  description: string;
  createdAt: string;
  paidAt?: string;
  environment: "test" | "live";
}

export interface StoredInvoice {
  id: string;
  num: string;
  client: string;
  date: string;
  lines: Array<{ ref: string; designation: string; qty: number; pu: number }>;
  tvaRate: number;
  remise: number;
  statut: "brouillon" | "envoyee" | "payee" | "annulee";
  paiement?: PaymentProvider;
}

const txKey = (userId: string) => `halio.finance.transactions.v1.${userId}`;
const invoiceKey = (userId: string) => `halio.finance.invoices.v1.${userId}`;
const stockKey = (userId: string) => `halio.finance.stocks.v1.${userId}`;
export const FINANCE_EVENT = "halio:finance-updated";

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export const readTransactions = (userId: string) => safeRead<FinanceTransaction[]>(txKey(userId), []);
export const readInvoices = (userId: string, fallback: StoredInvoice[] = []) => safeRead<StoredInvoice[]>(invoiceKey(userId), fallback);
export const readStocks = <T,>(userId: string, fallback: T[]) => safeRead<T[]>(stockKey(userId), fallback);

export function saveTransactions(userId: string, rows: FinanceTransaction[]) {
  localStorage.setItem(txKey(userId), JSON.stringify(rows));
  window.dispatchEvent(new CustomEvent(FINANCE_EVENT));
}

export function saveInvoices(userId: string, rows: StoredInvoice[]) {
  localStorage.setItem(invoiceKey(userId), JSON.stringify(rows));
  window.dispatchEvent(new CustomEvent(FINANCE_EVENT));
}

export function saveStocks<T>(userId: string, rows: T[]) {
  localStorage.setItem(stockKey(userId), JSON.stringify(rows));
  window.dispatchEvent(new CustomEvent(FINANCE_EVENT));
}

export const TOPUP_TAG = "Rechargement de compte";

export function walletBalance(rows: FinanceTransaction[]) {
  return rows.filter((t) => t.status === "paid").reduce((sum, t) => sum + (t.description.startsWith(TOPUP_TAG) ? t.amountFCFA : -t.amountFCFA), 0);
}

export function recordTestPayment(userId: string, input: Omit<FinanceTransaction, "id" | "createdAt" | "environment">) {
  const row: FinanceTransaction = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    environment: "test",
  };
  saveTransactions(userId, [row, ...readTransactions(userId)].slice(0, 250));
  return row;
}