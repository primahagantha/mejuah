import {
  type UseMutationResult,
  type UseQueryResult,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { Item } from "../../server/core/schema";
import { createItem, deleteItem, type ItemFilters, listItems, updateItem } from "./api";

export const itemKeys = {
  all: ["items"] as const,
  list: (filters: ItemFilters) => ["items", "list", filters] as const,
};

export function useItems(filters: ItemFilters = {}): UseQueryResult<Item[], Error> {
  return useQuery({ queryKey: itemKeys.list(filters), queryFn: () => listItems(filters) });
}

export function useCreateItem(): UseMutationResult<
  Item,
  Error,
  { title: string; description?: string }
> {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createItem,
    onSuccess: () => qc.invalidateQueries({ queryKey: itemKeys.all }),
  });
}

export function useUpdateItem(): UseMutationResult<
  Item,
  Error,
  { id: string; input: Parameters<typeof updateItem>[1] }
> {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Parameters<typeof updateItem>[1] }) =>
      updateItem(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: itemKeys.all }),
  });
}

export function useDeleteItem(): UseMutationResult<void, Error, string> {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteItem,
    onSuccess: () => qc.invalidateQueries({ queryKey: itemKeys.all }),
  });
}
