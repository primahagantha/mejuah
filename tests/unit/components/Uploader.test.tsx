// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import Uploader from "../../../src/islands/Uploader";
import { api } from "../../../src/lib/api-client";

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

  it("shows error status when confirm endpoint fails", async () => {
    const presignMock = vi.mocked(api.storage.presign.$post);
    const confirmMock = vi.mocked(api.storage.confirm.$post);
    presignMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ uploadUrl: "https://r2.test/obj", fileId: "f1" }), {
        status: 200,
      }) as never,
    );
    confirmMock.mockResolvedValueOnce(new Response("error", { status: 400 }) as never);
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(null, { status: 200 }));
    render(<Uploader />);
    const input = screen.getByLabelText("Choose file to upload");
    const file = new File(["hello"], "test.png", { type: "image/png" });
    fireEvent.change(input, { target: { files: [file] } });
    fireEvent.click(screen.getByRole("button", { name: "Upload" }));
    await waitFor(() => expect(screen.getByText("error")).toBeInTheDocument());
    fetchSpy.mockRestore();
  });
});
