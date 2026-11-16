// Formatting helpers for currency, select options and API error messages.

import { CURRENCY, LOCALE } from "./constants.js";

const currencyFormatter = new Intl.NumberFormat(LOCALE, { style: "currency", currency: CURRENCY });

export const formatCurrency = (amount) => currencyFormatter.format(amount);

export const toOptions = (values) => values.map((value) => ({ value, label: value }));

export function getErrorMessage(error) {
  const data = error.response?.data;
  if (data?.errors?.length) return data.errors.map(({ message }) => message).join(". ");
  return data?.message ?? "Something went wrong. Please try again.";
}
