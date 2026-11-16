// Everything the transactions page needs: filters, paging, loading and changes.

import { useCallback, useState } from "react";
import * as transactionsApi from "../api/transactionsApi.js";
import { TRANSACTIONS_PAGE_SIZE } from "../utils/constants.js";
import { useFetch } from "./useFetch.js";

const INITIAL_FILTERS = Object.freeze({ type: "", category: "", month: "" });

const withoutEmptyValues = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== ""));

export function useTransactions() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);

  const fetchPage = useCallback(
    () =>
      transactionsApi.listTransactions(
        withoutEmptyValues({ ...filters, page, limit: TRANSACTIONS_PAGE_SIZE }),
      ),
    [filters, page],
  );
  const { data, loading, error, reload } = useFetch(fetchPage);

  const updateFilters = (changes) => {
    setFilters((previous) => ({ ...previous, ...changes }));
    setPage(1);
  };

  const resetFilters = () => updateFilters(INITIAL_FILTERS);

  const create = async (payload) => {
    await transactionsApi.createTransaction(payload);
    reload();
  };

  const update = async (id, payload) => {
    await transactionsApi.updateTransaction(id, payload);
    reload();
  };

  const remove = async (id) => {
    await transactionsApi.deleteTransaction(id);
    const removedLastItemOnPage = data.items.length === 1 && page > 1;
    if (removedLastItemOnPage) setPage(page - 1);
    else reload();
  };

  return {
    transactions: data?.items ?? [],
    pagination: data?.pagination,
    hasData: data !== null,
    loading,
    error,
    reload,
    filters,
    updateFilters,
    resetFilters,
    setPage,
    create,
    update,
    remove,
  };
}
