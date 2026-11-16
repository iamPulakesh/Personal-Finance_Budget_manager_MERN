// Loads the income and expense category lists from the server.

import { getCategories } from "../api/categoriesApi.js";
import { useFetch } from "./useFetch.js";

const EMPTY_CATEGORIES = Object.freeze({ income: [], expense: [] });

// categories are defined once, on the server
export function useCategories() {
  const { data } = useFetch(getCategories);
  return data ?? EMPTY_CATEGORIES;
}
