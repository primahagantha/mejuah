// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ItemList } from "../../../src/features/items/components/ItemList";
import { useDeleteItem, useItems } from "../../../src/features/items/hooks";
import { useItemsUiStore } from "../../../src/features/items/store";
import type { Item } from "../../../src/server/core/schema";

vi.mock("../../../src/features/items/hooks", () => ({
  useItems: vi.fn(),
  useDeleteItem: vi.fn(),
}));

const mockedUseItems = vi.mocked(useItems);
const mockedUseDeleteItem = vi.mocked(useDeleteItem);

function makeItem(overrides: Partial<Item> = {}): Item {
  return {
    id: "item-1",
    userId: "user-1",
    title: "Buy milk",
    description: null,
    status: "todo",
    deletedAt: null,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
    ...overrides,
  };
}

beforeEach(() => {
  useItemsUiStore.setState({ filters: {}, dialogOpen: false });
  mockedUseDeleteItem.mockReturnValue({
    mutate: vi.fn(),
  } as unknown as ReturnType<typeof useDeleteItem>);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("ItemList", () => {
  it("shows loading state", () => {
    mockedUseItems.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    } as unknown as ReturnType<typeof useItems>);
    render(<ItemList />);
    expect(screen.getByText("Loading…")).toBeInTheDocument();
  });

  it("shows error state", () => {
    mockedUseItems.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
    } as unknown as ReturnType<typeof useItems>);
    render(<ItemList />);
    expect(screen.getByText("Failed to load items.")).toBeInTheDocument();
  });

  it("shows empty state", () => {
    mockedUseItems.mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof useItems>);
    render(<ItemList />);
    expect(screen.getByText("No items yet.")).toBeInTheDocument();
  });

  it("renders one row with title and status badge", () => {
    mockedUseItems.mockReturnValue({
      data: [makeItem({ title: "Buy milk", status: "todo" })],
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof useItems>);
    render(<ItemList />);
    expect(screen.getByText("Buy milk")).toBeInTheDocument();
    expect(screen.getByText("todo")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });
});
