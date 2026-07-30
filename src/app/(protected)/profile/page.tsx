import type { Metadata } from "next";
import { requireUser, getProfile } from "@/server/queries/user";
import { PageHeader } from "@/components/shared/page-header";
import { ProfileForm } from "@/components/profile/profile-form";

export const metadata: Metadata = { title: "Perfil" };

export default async function ProfilePage() {
  const [user, profile] = await Promise.all([requireUser(), getProfile()]);

  return (
    <div className="space-y-8">
      <PageHeader title="Perfil" description="Gestioná tus datos personales." />
      <ProfileForm profile={profile} email={user.email ?? ""} />
    </div>
  );
}
