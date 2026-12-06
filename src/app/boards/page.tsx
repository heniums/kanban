import Link from "next/link";
import { verifySession } from "@/lib/dal";
import { listBoardsAction } from "@/lib/actions/boards";
import { BoardCard } from "@/components/boards/board-card";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/layout/PageContainer";
import { Trash2 } from "lucide-react";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export default async function BoardsPage() {
  await verifySession();

  const { owned, shared } = await listBoardsAction();

  return (
    <PageContainer as="main">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Boards</h1>
          <p className="text-muted-foreground">Manage and organize your kanban boards.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline">
            <Link href="/trash">
              <Trash2 className="mr-2 size-4" />
              Trash
            </Link>
          </Button>
          <Button asChild>
            <Link href="/boards/new">Create board</Link>
          </Button>
        </div>
      </div>

      <section className="mb-10">
        <h2 className="mb-4 text-lg font-semibold">My Boards</h2>
        {owned.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center">
            <p className="text-muted-foreground">No boards yet. Create one to get started.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {owned.map((board) => (
              <BoardCard key={board.id} board={board} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">Shared with me</h2>
        {shared.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center">
            <p className="text-muted-foreground">
              No boards shared with you yet. When someone invites you to their board, it will appear
              here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shared.map((board) => (
              <BoardCard key={board.id} board={board} />
            ))}
          </div>
        )}
      </section>
    </PageContainer>
  );
}
