import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { authClient } from "../lib/auth-client";

type Phase = "idle" | "confirm";

function totpSecret(uri: string): string {
  try {
    return new URL(uri).searchParams.get("secret") ?? uri;
  } catch {
    return uri;
  }
}

export default function TwoFactorSetup(): React.JSX.Element {
  const { data: session, isPending, refetch } = authClient.useSession();
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [totpUri, setTotpUri] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  const user = session?.user as unknown as { twoFactorEnabled?: boolean } | undefined;
  const enabled = user?.twoFactorEnabled === true;

  if (isPending) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  const handleEnable = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError("");
    setNotice("");
    setPending(true);
    try {
      const res = await authClient.twoFactor.enable({ password });
      if (res.error || !res.data || res.data.method !== "totp") {
        setError(res.error?.message ?? "Could not start enrollment");
        return;
      }
      setTotpUri(res.data.totpURI);
      setBackupCodes(res.data.backupCodes);
      setPhase("confirm");
    } catch {
      setError("Could not start enrollment");
    } finally {
      setPending(false);
    }
  };

  const handleConfirm = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError("");
    setPending(true);
    try {
      const res = await authClient.twoFactor.verifyTotp({ code, trustDevice: true });
      if (res.error) {
        setError(res.error.message ?? "Invalid code");
        return;
      }
      setPhase("idle");
      setTotpUri("");
      setBackupCodes([]);
      setPassword("");
      setCode("");
      setNotice("Two-factor authentication is on.");
      await refetch();
    } catch {
      setError("Invalid code");
    } finally {
      setPending(false);
    }
  };

  const handleDisable = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError("");
    setNotice("");
    setPending(true);
    try {
      const res = await authClient.twoFactor.disable({ password });
      if (res.error) {
        setError(res.error.message ?? "Could not disable two-factor");
        return;
      }
      setPassword("");
      setNotice("Two-factor authentication is off.");
      await refetch();
    } catch {
      setError("Could not disable two-factor");
    } finally {
      setPending(false);
    }
  };

  const handleCopy = async (value: string): Promise<void> => {
    try {
      await navigator.clipboard.writeText(value);
      setNotice("Copied to clipboard.");
    } catch {
      setError("Copy failed — select the text manually.");
    }
  };

  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <h3 className="font-semibold">Two-factor authentication</h3>
      {notice ? (
        <p role="status" className="mt-2 text-sm text-muted-foreground">
          {notice}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      ) : null}
      {enabled ? (
        <form onSubmit={handleDisable} className="mt-4 flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            Two-factor is on for this account. Enter your password to turn it off.
          </p>
          <div className="flex flex-col gap-1">
            <label htmlFor="tfa-disable-password" className="text-sm font-medium">
              Password
            </label>
            <Input
              id="tfa-disable-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" variant="outline" disabled={pending}>
            {pending ? "Working…" : "Turn off two-factor"}
          </Button>
        </form>
      ) : phase === "confirm" ? (
        <div className="mt-4 flex flex-col gap-4">
          <div>
            <p className="text-sm text-muted-foreground">
              Scan this code with your authenticator app, then enter the 6-digit code below.
            </p>
            <div className="mt-3 inline-block rounded-md border border-border bg-white p-3">
              <QRCodeSVG value={totpUri} size={192} level="M" title="Two-factor setup code" />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <code className="rounded bg-muted px-2 py-1 font-mono text-xs break-all">
                {totpSecret(totpUri)}
              </code>
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleCopy(totpSecret(totpUri))}
              >
                Copy secret
              </Button>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium">Backup codes</p>
            <p className="text-sm text-muted-foreground">
              Save these somewhere safe — each works once if you lose your device.
            </p>
            <ul className="mt-2 grid grid-cols-2 gap-1 font-mono text-xs">
              {backupCodes.map((backup) => (
                <li key={backup} className="rounded bg-muted px-2 py-1">
                  {backup}
                </li>
              ))}
            </ul>
          </div>
          <form onSubmit={handleConfirm} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="tfa-confirm-code" className="text-sm font-medium">
                6-digit code
              </label>
              <Input
                id="tfa-confirm-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={pending}>
              {pending ? "Verifying…" : "Verify and finish"}
            </Button>
          </form>
        </div>
      ) : (
        <form onSubmit={handleEnable} className="mt-4 flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            Add a TOTP authenticator app as a second step at sign-in.
          </p>
          <div className="flex flex-col gap-1">
            <label htmlFor="tfa-enable-password" className="text-sm font-medium">
              Password
            </label>
            <Input
              id="tfa-enable-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={pending}>
            {pending ? "Working…" : "Set up two-factor"}
          </Button>
        </form>
      )}
    </div>
  );
}
