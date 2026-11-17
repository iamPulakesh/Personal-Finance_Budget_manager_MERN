// Everything the transactions page needs: filters, paging, the category summary and changes.

import { useCallback, useState } from "react";
import * as transactionsApi from "../api/transactionsApi.js";
import { TRANSACTIONS_PAGE_SIZE } from "../utils/constants.js";
import { useFetch } from "./useFetch.js";

const INITIAL_FILTERS = Object.freeze({ type: "", category: "", month: "", from: "", to: "" });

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

  // category totals for the chart: same filters, but across all pages
  const fetchSummary = useCallback(
    () => transactionsApi.getTransactionSummary(withoutEmptyValues(filters)),
    [filters],
  );
  const { data: summary, reload: reloadSummary } = useFetch(fetchSummary);

  // after a change both the list and the chart are out of date
  const reloadAll = () => {
    reload();
    reloadSummary();
  };

  const updateFilters = (changes) => {
    setFilters((previous) => ({ ...previous, ...changes }));
    setPage(1);
  };

  const resetFilters = () => updateFilters(INITIAL_FILTERS);

  const create = async (payload) => {
    await transactionsApi.createTransaction(payload);
    reloadAll();
  };

  const update = async (id, payload) => {
    await transactionsApi.updateTransaction(id, payload);
    reloadAll();
  };

  const remove = async (id) => {
    await transactionsApi.deleteTransaction(id);
    const removedLastItemOnPage = data.items.length === 1 && page > 1;
    reloadSummary();
    if (removedLastItemOnPage) setPage(page - 1);
    else reload();
  };

  return {
    transactions: data?.items ?? [],
    pagination: data?.pagination,
    summary,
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
