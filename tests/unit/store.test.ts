import { beforeEach, describe, expect, it } from "vitest";
import { useItemsUiStore } from "../../src/features/items/store";

beforeEach(() => {
  useItemsUiStore.setState({ filters: {}, dialogOpen: false });
});

describe("useItemsUiStore", () => {
  it("has empty filters and closed dialog initially", () => {
    const state = useItemsUiStore.getState();
    expect(state.filters).toEqual({});
    expect(state.dialogOpen).toBe(false);
  });

  it("sets filter status", () => {
    useItemsUiStore.getState().setFilter("todo");
    expect(useItemsUiStore.getState().filters).toEqual({ status: "todo" });
    useItemsUiStore.getState().setFilter("done");
    expect(useItemsUiStore.getState().filters).toEqual({ status: "done" });
  });

  it("clears filter status", () => {
    useItemsUiStore.getState().setFilter("todo");
    useItemsUiStore.getState().setFilter(undefined);
    expect(useItemsUiStore.getState().filters.status).toBeUndefined();
  });

  it("toggles dialog open", () => {
    useItemsUiStore.getState().setDialogOpen(true);
    expect(useItemsUiStore.getState().dialogOpen).toBe(true);
    useItemsUiStore.getState().setDialogOpen(false);
    expect(useItemsUiStore.getState().dialogOpen).toBe(false);
  });
});
