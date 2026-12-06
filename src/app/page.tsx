import { auth } from "@/auth";
import { connection } from "next/server";
import { listBoardsAction } from "@/lib/actions/boards";
import { MarketingLanding } from "@/components/marketing/marketing-landing";
import { FirstRunEmptyState } from "@/components/dashboard/first-run-empty-state";
import { DashboardHome } from "@/components/dashboard/dashboard-home";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export default async function Home() {
  // Route is per-user; opt out of prerendering (Auth.js touches crypto.getRandomValues mid-render).
  await connection();
  const session = await auth();

  if (!session?.user?.id) {
    return <MarketingLanding />;
  }

  const { owned, shared } = await listBoardsAction();

  if (owned.length === 0) {
    return <FirstRunEmptyState />;
  }

  return <DashboardHome owned={owned} shared={shared} />;
}
