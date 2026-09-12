import { api } from "../../lib/api-client";
import type { Item } from "../../server/core/schema";

export interface ItemFilters {
  status?: "todo" | "in_progress" | "done";
}

export type UpdateItemInput = Partial<Pick<Item, "title" | "description" | "status">>;

export async function listItems(filters: ItemFilters = {}): Promise<Item[]> {
  const res = await api.items.$get({ query: {} });
  if (!res.ok) throw new Error("Failed to load items");
  const body = await res.json();
  const all = body.items as unknown as Item[];
  if (!filters.status) return all;
  return all.filter((item) => item.status === filters.status);
}

export async function createItem(input: { title: string; description?: string }): Promise<Item> {
  const res = await api.items.$post({ json: input });
  if (!res.ok) throw new Error("Failed to create item");
  return ((await res.json()) as unknown as { item: Item }).item;
}

export async function updateItem(id: string, input: UpdateItemInput): Promise<Item> {
  const res = await api.items[":id"].$patch({
    param: { id },
    json: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(typeof input.description === "string" ? { description: input.description } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
    },
  });
  if (!res.ok) throw new Error("Failed to update item");
  return ((await res.json()) as unknown as { item: Item }).item;
}

export async function deleteItem(id: string): Promise<void> {
  const res = await api.items[":id"].$delete({ param: { id } });
  if (!res.ok) throw new Error("Failed to delete item");
}
