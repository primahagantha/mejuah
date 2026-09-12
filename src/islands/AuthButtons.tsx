import { useEffect, useState } from "react";
import { Button } from "../components/ui/button";
import { api } from "../lib/api-client";

export default function AuthButtons(): React.JSX.Element {
  const [user, setUser] = useState<{ email: string } | null>(null);
  useEffect(() => {
    api.me
      .$get()
      .then(async (r) => setUser(r.ok ? (await r.json()).user : null))
      .catch(() => setUser(null));
  }, []);
  if (user) {
    return <p className="text-sm">Signed in as {user.email}</p>;
  }
  return (
    <div className="flex justify-center gap-3">
      <a href="/login">
        <Button variant="outline">Login</Button>
      </a>
      <a href="/signup">
        <Button>Sign up</Button>
      </a>
    </div>
  );
}
