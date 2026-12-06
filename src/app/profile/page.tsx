import { verifySession } from "@/lib/dal";
import { getUserById } from "@/lib/data/auth";
import { ProfileSettings } from "@/components/profile/profile-settings";
import { notFound } from "next/navigation";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export default async function ProfilePage() {
  const { userId } = await verifySession();
  const user = await getUserById(userId);

  if (!user) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Profile Settings</h1>
      <ProfileSettings user={user} />
    </main>
  );
}
