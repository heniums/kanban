import "server-only";
import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import { getListsByBoardId } from "@/lib/data/lists";
import {
  getCardsByBoardId,
  getCardLabelsByBoardId,
  getCardAssigneesByBoardId,
  getCardAttachmentPreviewsByBoardId,
} from "@/lib/data/cards";
import { getChecklistProgressByBoardId } from "@/lib/data/checklists";
import { getCommentCountsByBoardId } from "@/lib/data/comments";

export const boardTag = (boardId: string) => `board:${boardId}`;

export async function getBoardSnapshot(boardId: string) {
  "use cache";
  cacheLife("hours"); // bounds worst-case staleness if a future mutation forgets invalidation
  cacheTag(boardTag(boardId));
  const [
    lists,
    cards,
    cardLabelsMap,
    cardAssigneesMap,
    checklistProgressMap,
    commentCountsMap,
    attachmentPreviewMap,
  ] = await Promise.all([
    getListsByBoardId(boardId),
    getCardsByBoardId(boardId),
    getCardLabelsByBoardId(boardId),
    getCardAssigneesByBoardId(boardId),
    getChecklistProgressByBoardId(boardId),
    getCommentCountsByBoardId(boardId),
    getCardAttachmentPreviewsByBoardId(boardId),
  ]);
  return {
    lists,
    cards,
    cardLabelsMap,
    cardAssigneesMap,
    checklistProgressMap,
    commentCountsMap,
    attachmentPreviewMap,
  };
}

export function invalidateBoard(boardId: string) {
  revalidatePath(`/boards/${boardId}`); // acting client's Router Cache
  revalidateTag(boardTag(boardId), { expire: 0 }); // blocking: next read recomputes, never serves stale
}
