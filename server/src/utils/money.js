// Rounds money to 2 decimals and checks amounts don't have more than that.

import { MONEY_DECIMAL_PLACES } from "../constants/validation.js";

const FACTOR = 10 ** MONEY_DECIMAL_PLACES;

// fixes float noise, e.g. 0.1 + 0.2
export function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * FACTOR) / FACTOR;
}

export function hasValidPrecision(value) {
  return roundMoney(value) === value;
}
