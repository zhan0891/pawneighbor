import { PROVIDER_COMMISSION, SERVICE_FEE } from "./mock-data";
import type { Provider, ServiceId } from "./types";

export interface PriceBreakdown {
  price: number;
  fee: number;
  total: number;
}

export function priceFor(provider: Provider, service: ServiceId): PriceBreakdown | null {
  const price = provider.prices[service];
  if (price == null) return null;
  const fee = SERVICE_FEE[service];
  return { price, fee, total: price + fee };
}

export function providerPayout(price: number) {
  const commission = Math.round(price * PROVIDER_COMMISSION * 100) / 100;
  return { commission, payout: Math.round((price - commission) * 100) / 100 };
}

const cad = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", currencyDisplay: "narrowSymbol" });

/** CA$-free formatting ("$31.00"); currency is labelled once per screen as CAD. */
export function money(n: number, opts: { cents?: boolean } = {}): string {
  const s = cad.format(n);
  return opts.cents === false || Number.isInteger(n) && opts.cents !== true ? s.replace(/\.00$/, "") : s;
}
