import { QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "../components/ui/button";
import { ItemForm, ItemList, useItemsUiStore } from "../features/items";
import { queryClient } from "../lib/query-client";

type StatusFilter = "todo" | "in_progress" | "done" | undefined;

const FILTERS: StatusFilter[] = [undefined, "todo", "in_progress", "done"];

export default function ItemsDashboard(): React.JSX.Element {
  const setOpen = useItemsUiStore((s) => s.setDialogOpen);
  const status = useItemsUiStore((s) => s.filters.status);
  const setFilter = useItemsUiStore((s) => s.setFilter);
  const [client] = useState(() => queryClient);
  return (
    <QueryClientProvider client={client}>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-2">
          {FILTERS.map((s) => (
            <Button
              key={s ?? "all"}
              variant={status === s ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(s)}
            >
              {s ?? "all"}
            </Button>
          ))}
        </div>
        <Button onClick={() => setOpen(true)}>New item</Button>
      </div>
      <ItemList />
      <ItemForm />
    </QueryClientProvider>
  );
}
