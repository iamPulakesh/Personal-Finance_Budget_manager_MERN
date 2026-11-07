import { CURRENCY, LOCALE } from "./constants.js";

const currencyFormatter = new Intl.NumberFormat(LOCALE, { style: "currency", currency: CURRENCY });

export const formatCurrency = (amount) => currencyFormatter.format(amount);

export const formatPercent = (percent) => `${Math.round(percent)}%`;

export const toOptions = (values) => values.map((value) => ({ value, label: value }));

export function getErrorMessage(error) {
  const data = error.response?.data;
  if (data?.errors?.length) return data.errors.map(({ message }) => message).join(". ");
  return data?.message ?? "Something went wrong. Please try again.";
}
