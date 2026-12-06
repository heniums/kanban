import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getBoardById } from "@/lib/data/boards";
import { hasPermission, BoardPermission } from "@/lib/permissions";
import { verifySession } from "@/lib/dal";
import { getBoardMembers } from "@/lib/data/members";
import { BoardHero } from "@/components/boards/board-hero";
import { BoardSettingsTabs } from "@/components/boards/board-settings-tabs";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

interface BoardSettingsPageProps {
  params: Promise<{ boardId: string }>;
}

export default async function BoardSettingsPage({ params }: BoardSettingsPageProps) {
  const { userId } = await verifySession();

  const { boardId } = await params;
  const board = await getBoardById(boardId, { userId });

  if (!board) {
    notFound();
  }

  const canManageSettings = await hasPermission(userId, boardId, BoardPermission.MANAGE_SETTINGS);

  if (!canManageSettings) {
    redirect(`/boards/${boardId}`);
  }

  const members = await getBoardMembers(boardId);

  return (
    <div className="bg-background min-h-[calc(100vh-4rem)]">
      <BoardHero
        board={board}
        variant="full"
        breadcrumb={
          <Link href={`/boards/${boardId}`} className="text-sm underline-offset-4 hover:underline">
            &larr; Back to board
          </Link>
        }
      />

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <BoardSettingsTabs board={board} initialMembers={members} />
      </div>
    </div>
  );
}
