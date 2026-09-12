// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import Uploader from "../../../src/islands/Uploader";

vi.mock("../../../src/lib/api-client", () => ({
  api: {
    storage: {
      presign: { $post: vi.fn() },
      confirm: { $post: vi.fn() },
    },
  },
}));

afterEach(() => {
  cleanup();
});

describe("Uploader", () => {
  it("renders file input and disabled Upload without a file", () => {
    render(<Uploader />);
    expect(screen.getByLabelText("Choose file to upload")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Upload" })).toBeDisabled();
  });
});
