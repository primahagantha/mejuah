import { useState } from "react";
import { Button } from "../../../components/ui/button";
import { Dialog } from "../../../components/ui/dialog";
import { Input } from "../../../components/ui/input";
import { useCreateItem } from "../hooks";
import { useItemsUiStore } from "../store";

export function ItemForm(): React.JSX.Element {
  const open = useItemsUiStore((s) => s.dialogOpen);
  const setOpen = useItemsUiStore((s) => s.setDialogOpen);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const create = useCreateItem();
  const submit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    setError(null);
    try {
      await create.mutateAsync({ title: title.trim() });
      setTitle("");
      setOpen(false);
    } catch {
      setError("Failed to create item. Please try again.");
    }
  };
  return (
    <Dialog open={open} onClose={() => setOpen(false)} title="New item">
      <form onSubmit={(e) => void submit(e)} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="item-title" className="text-sm font-medium text-foreground">
            Title
          </label>
          <Input
            id="item-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Item title"
            required
          />
        </div>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={create.isPending}>
            Create
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
