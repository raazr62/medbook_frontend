/** Prices are stored in US dollars. */
export const formatMoney = (amount: number, locale: string) =>
  new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(amount);

/** A price from the API, or `null` when there is none. */
export const toPrice = (value?: string | number | null) => {
  const price = Number.parseFloat(String(value ?? ""));
  return Number.isFinite(price) && price > 0 ? price : null;
};
