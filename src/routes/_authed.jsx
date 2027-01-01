import { Navigate, Outlet, createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import AppShell from "@/components/AppShell";
import { AuthGateError, requireSignedIn } from "@/components/auth/AuthGate";
import { ProfileProvider, useProfile } from "@/lib/profile-context";

export const Route = createFileRoute("/_authed")({
  ssr: false,
  beforeLoad: requireSignedIn,
  errorComponent: AuthGateError,
  component: AuthedLayout,
});

function AuthedLayout() {
  return (
    <ProfileProvider>
      <ProfileGate />
    </ProfileProvider>
  );
}

function ProfileGate() {
  const { profile, loading } = useProfile();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Loading" />
      </div>
    );
  }

  if (!profile) return <Navigate to="/welcome" />;

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
