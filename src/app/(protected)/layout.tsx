import { requireUser, getProfile } from "@/server/queries/user";
import { Sidebar } from "@/components/dashboard/sidebar";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const profile = await getProfile();

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="md:pl-60">
        <DashboardHeader
          email={user.email ?? ""}
          fullName={profile?.full_name}
          avatarUrl={profile?.avatar_url}
        />
        <main className="container max-w-5xl py-8">{children}</main>
      </div>
    </div>
  );
}
