// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import TwoFactorSetup from "../../../src/islands/TwoFactorSetup";
import { authClient } from "../../../src/lib/auth-client";

vi.mock("../../../src/lib/auth-client", () => ({
  authClient: {
    useSession: vi.fn(),
    twoFactor: { enable: vi.fn(), verifyTotp: vi.fn(), disable: vi.fn() },
  },
}));

const sessionMock = vi.mocked(authClient.useSession);
const enableMock = vi.mocked(authClient.twoFactor.enable);
const verifyMock = vi.mocked(authClient.twoFactor.verifyTotp);
const disableMock = vi.mocked(authClient.twoFactor.disable);

function sessionWith(twoFactorEnabled: boolean): void {
  sessionMock.mockReturnValue({
    data: { user: { twoFactorEnabled } },
    isPending: false,
    refetch: vi.fn(),
  } as never);
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("TwoFactorSetup", () => {
  it("renders the enrollment form when two-factor is off", () => {
    sessionWith(false);
    render(<TwoFactorSetup />);
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Set up two-factor" })).toBeInTheDocument();
  });

  it("renders the disable form when two-factor is on", () => {
    sessionWith(true);
    render(<TwoFactorSetup />);
    expect(screen.getByText(/Two-factor is on for this account/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Turn off two-factor" })).toBeInTheDocument();
  });

  it("completes enable then verify and announces the result", async () => {
    sessionWith(false);
    enableMock.mockResolvedValue({
      data: {
        method: "totp",
        totpURI: "otpauth://totp/Demo?secret=ABC123",
        backupCodes: ["one", "two"],
      },
      error: null,
    } as never);
    verifyMock.mockResolvedValue({ data: { status: true }, error: null } as never);
    render(<TwoFactorSetup />);

    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret-pw" } });
    fireEvent.click(screen.getByRole("button", { name: "Set up two-factor" }));

    expect(await screen.findByText("ABC123")).toBeInTheDocument();
    expect(screen.getByLabelText("6-digit code")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("6-digit code"), { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify and finish" }));

    expect(await screen.findByText("Two-factor authentication is on.")).toBeInTheDocument();
    expect(verifyMock).toHaveBeenCalledWith({ code: "123456", trustDevice: true });
  });

  it("disables two-factor and announces the result", async () => {
    sessionWith(true);
    disableMock.mockResolvedValue({ data: { status: true }, error: null } as never);
    render(<TwoFactorSetup />);

    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret-pw" } });
    fireEvent.click(screen.getByRole("button", { name: "Turn off two-factor" }));

    expect(await screen.findByText("Two-factor authentication is off.")).toBeInTheDocument();
    expect(disableMock).toHaveBeenCalledWith({ password: "secret-pw" });
  });
});
