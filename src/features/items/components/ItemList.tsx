import { Badge } from "../../../components/ui/badge";
import { Card } from "../../../components/ui/card";
import { useDeleteItem, useItems } from "../hooks";
import { useItemsUiStore } from "../store";

export function ItemList(): React.JSX.Element {
  const filters = useItemsUiStore((s) => s.filters);
  const { data, isLoading, isError } = useItems(filters);
  const remove = useDeleteItem();
  if (isLoading) return <p className="text-sm text-neutral-500">Loading…</p>;
  if (isError) return <p className="text-sm text-red-600">Failed to load items.</p>;
  if (!data?.length) return <p className="text-sm text-neutral-500">No items yet.</p>;
  return (
    <ul className="grid gap-3">
      {data.map((item) => (
        <li key={item.id}>
          <Card className="flex items-center justify-between">
            <div>
              <p className="font-medium">{item.title}</p>
              {item.description ? (
                <p className="text-sm text-neutral-500">{item.description}</p>
              ) : null}
            </div>
            <div className="flex items-center gap-2">
              <Badge>{item.status}</Badge>
              <button
                type="button"
                className="text-sm text-red-600"
                onClick={() => remove.mutate(item.id)}
              >
                Delete
              </button>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}
