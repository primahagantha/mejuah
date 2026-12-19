import { Button } from "../components/ui/button";
import { authClient } from "../lib/auth-client";

export default function AuthButtons(): React.JSX.Element {
  const { data: session, isPending } = authClient.useSession();

  const handleSignOut = async (): Promise<void> => {
    await authClient.signOut();
    window.location.href = "/";
  };

  if (isPending) {
    return <p className="text-sm text-muted-foreground">Checking session…</p>;
  }

  if (session?.user) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <a
          href="/dashboard"
          className="inline-flex h-10 items-center justify-center rounded-md bg-accent px-5 text-sm font-medium text-accent-foreground transition-all duration-150 hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Open dashboard
        </a>
        <Button type="button" variant="outline" onClick={() => void handleSignOut()}>
          Sign out
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <a
        href="/signup"
        className="inline-flex h-10 items-center justify-center rounded-md bg-accent px-5 text-sm font-medium text-accent-foreground transition-all duration-150 hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Get started
      </a>
      <a
        href="/login"
        className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-muted active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Sign in
      </a>
    </div>
  );
}
