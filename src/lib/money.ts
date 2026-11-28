/** Prices are stored in US dollars; invoices name their currency. */
export const formatMoney = (amount: number | string, locale: string, currency = "USD") =>
  new Intl.NumberFormat(locale, { style: "currency", currency: currency.toUpperCase() }).format(Number(amount));

/** A price from the API, or `null` when there is none. */
export const toPrice = (value?: string | number | null) => {
  const price = Number.parseFloat(String(value ?? ""));
  return Number.isFinite(price) && price > 0 ? price : null;
};
