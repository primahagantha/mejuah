import { Button } from "../components/ui/button";
import { authClient } from "../lib/auth-client";

export default function AuthButtons(): React.JSX.Element {
  const { data: session, isPending } = authClient.useSession();

  const handleSignOut = async (): Promise<void> => {
    await authClient.signOut();
    window.location.href = "/";
  };

  if (isPending) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (session?.user) {
    return (
      <div className="flex items-center gap-3">
        <p className="text-sm">Signed in as {session.user.email}</p>
        <Button type="button" variant="outline" onClick={() => void handleSignOut()}>
          Sign out
        </Button>
      </div>
    );
  }

  return (
    <div className="flex justify-center gap-3">
      <a href="/login">
        <Button type="button" variant="outline">
          Login
        </Button>
      </a>
      <a href="/signup">
        <Button type="button">Sign up</Button>
      </a>
    </div>
  );
}
