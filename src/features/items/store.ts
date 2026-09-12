import { create } from "zustand";

interface ItemsUiState {
  filters: { status?: "todo" | "in_progress" | "done" };
  dialogOpen: boolean;
  setFilter: (status?: "todo" | "in_progress" | "done") => void;
  setDialogOpen: (open: boolean) => void;
}

export const useItemsUiStore = create<ItemsUiState>((set) => ({
  filters: {},
  dialogOpen: false,
  setFilter: (status) => set({ filters: { status } }),
  setDialogOpen: (dialogOpen) => set({ dialogOpen }),
}));
