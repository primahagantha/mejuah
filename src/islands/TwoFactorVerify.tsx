import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { authClient } from "../lib/auth-client";

export default function TwoFactorVerify(): React.JSX.Element {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError("");
    setPending(true);
    try {
      const res = await authClient.twoFactor.verifyTotp({ code, trustDevice: true });
      if (res.error) {
        setError(res.error.message ?? "Invalid code");
        return;
      }
      window.location.href = "/dashboard";
    } catch {
      setError("Invalid code");
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        Enter the 6-digit code from your authenticator app.
      </p>
      <div className="flex flex-col gap-1">
        <label htmlFor="tfa-verify-code" className="text-sm font-medium">
          6-digit code
        </label>
        <Input
          id="tfa-verify-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
      </div>
      {error ? (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Verifying…" : "Verify"}
      </Button>
    </form>
  );
}
