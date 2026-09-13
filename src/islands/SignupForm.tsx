import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { authClient } from "../lib/auth-client";

export default function SignupForm(): React.JSX.Element {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError("");
    setPending(true);
    try {
      const res = await authClient.signUp.email({ name, email, password });
      if (res.error) {
        setError(res.error.message ?? "Sign up failed");
        return;
      }
      window.location.href = "/dashboard";
    } catch {
      setError("Sign up failed");
    } finally {
      setPending(false);
    }
  };

  const handleSocial = async (provider: "google" | "github"): Promise<void> => {
    setError("");
    setPending(true);
    try {
      const res = await authClient.signIn.social({ provider, callbackURL: "/dashboard" });
      if (res.error) setError(res.error.message ?? "Sign up failed");
    } catch {
      setError("Sign up failed");
    } finally {
      setPending(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="signup-name" className="text-sm font-medium">
            Name
          </label>
          <Input
            id="signup-name"
            type="text"
            name="name"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="signup-email" className="text-sm font-medium">
            Email
          </label>
          <Input
            id="signup-email"
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="signup-password" className="text-sm font-medium">
            Password
          </label>
          <Input
            id="signup-password"
            type="password"
            name="password"
            autoComplete="new-password"
            required
            minLength={8}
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
          {pending ? "Creating account…" : "Create account"}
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
