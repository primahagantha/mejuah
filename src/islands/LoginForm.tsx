import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { authClient } from "../lib/auth-client";

export default function LoginForm(): React.JSX.Element {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError("");
    setPending(true);
    try {
      const res = await authClient.signIn.email({ email, password });
      if (res.error) {
        setError(res.error.message ?? "Sign in failed");
        return;
      }
      const data = res.data as unknown as { twoFactorRedirect?: boolean } | null;
      window.location.href = data?.twoFactorRedirect ? "/two-factor" : "/dashboard";
    } catch {
      setError("Sign in failed");
    } finally {
      setPending(false);
    }
  };

  const handleSocial = async (provider: "google" | "github"): Promise<void> => {
    setError("");
    setPending(true);
    try {
      const res = await authClient.signIn.social({ provider, callbackURL: "/dashboard" });
      if (res.error) setError(res.error.message ?? "Sign in failed");
    } catch {
      setError("Sign in failed");
    } finally {
      setPending(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="login-email" className="text-sm font-medium">
            Email
          </label>
          <Input
            id="login-email"
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="login-password" className="text-sm font-medium">
            Password
          </label>
          <Input
            id="login-password"
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error ? (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={pending}>
          {pending ? "Logging in…" : "Log in"}
        </Button>
      </form>
      <div className="mt-4 flex gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => void handleSocial("google")}
        >
          Continue with Google
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => void handleSocial("github")}
        >
          Continue with GitHub
        </Button>
      </div>
    </div>
  );
}
