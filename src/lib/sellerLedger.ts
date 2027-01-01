export type LedgerEntry = { id: string; sellerId: string; auctionId: string; title: string; gross: number; fee: number; net: number; at: string };
const KEY = "seller_ledger_v1";
export function readLedger(): LedgerEntry[] { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } }
export function creditSeller(e: LedgerEntry) {
  const rows = readLedger(); if (rows.some(r => r.auctionId === e.auctionId)) return;
  localStorage.setItem(KEY, JSON.stringify([e, ...rows])); window.dispatchEvent(new Event("commerce-sync"));
}
