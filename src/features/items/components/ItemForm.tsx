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
  const create = useCreateItem();
  const submit = async (): Promise<void> => {
    if (!title.trim()) return;
    await create.mutateAsync({ title });
    setTitle("");
    setOpen(false);
  };
  return (
    <Dialog open={open} onClose={() => setOpen(false)} title="New item">
      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="outline" onClick={() => setOpen(false)}>
          Cancel
        </Button>
        <Button onClick={submit} disabled={create.isPending}>
          Create
        </Button>
      </div>
    </Dialog>
  );
}
