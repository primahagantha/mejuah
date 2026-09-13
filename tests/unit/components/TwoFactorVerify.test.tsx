// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import TwoFactorVerify from "../../../src/islands/TwoFactorVerify";
import { authClient } from "../../../src/lib/auth-client";

vi.mock("../../../src/lib/auth-client", () => ({
  authClient: {
    useSession: vi.fn(),
    twoFactor: { enable: vi.fn(), verifyTotp: vi.fn(), disable: vi.fn() },
  },
}));

const verifyMock = vi.mocked(authClient.twoFactor.verifyTotp);

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("TwoFactorVerify", () => {
  it("verifies the code and redirects to the dashboard", async () => {
    verifyMock.mockResolvedValue({ data: { status: true }, error: null } as never);
    const original = window.location;
    Object.defineProperty(window, "location", {
      value: { href: "" },
      writable: true,
      configurable: true,
    });
    try {
      render(<TwoFactorVerify />);
      fireEvent.change(screen.getByLabelText("6-digit code"), {
        target: { value: "654321" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Verify" }));
      await vi.waitFor(() => {
        expect(verifyMock).toHaveBeenCalledWith({ code: "654321", trustDevice: true });
      });
      expect(window.location.href).toBe("/dashboard");
    } finally {
      Object.defineProperty(window, "location", { value: original, configurable: true });
    }
  });

  it("shows an error when the code is rejected", async () => {
    verifyMock.mockResolvedValue({
      data: null,
      error: { message: "Invalid code" },
    } as never);
    render(<TwoFactorVerify />);
    fireEvent.change(screen.getByLabelText("6-digit code"), { target: { value: "000000" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid code");
  });
});
