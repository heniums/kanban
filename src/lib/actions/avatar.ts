"use server";

import { verifySession } from "@/lib/dal";
import { invalidateBoard } from "@/lib/cache/board-cache";
import { updateUserAvatar, getUserById } from "@/lib/data/auth";
import { getBoardIdsByAssignedUser } from "@/lib/data/cards";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { z } from "zod";

async function invalidateAssigneeBoards(userId: string) {
  // Cached board snapshots embed this user's avatar in assignee chips.
  for (const boardId of await getBoardIdsByAssignedUser(userId)) {
    invalidateBoard(boardId);
  }
}

const updateAvatarSchema = z.object({
  avatarUrl: z.string().url(),
  avatarPublicId: z.string().min(1),
});

export async function updateUserAvatarAction(input: unknown) {
  const { userId: currentUserId } = await verifySession();

  const parsed = updateAvatarSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Invalid input" };
  }

  const currentUser = await getUserById(currentUserId);
  if (!currentUser) {
    return { error: "User not found" };
  }

  // Delete old avatar from Cloudinary if exists
  if (currentUser.avatarPublicId) {
    await deleteCloudinaryAsset(currentUser.avatarPublicId);
  }

  const user = await updateUserAvatar(
    currentUserId,
    parsed.data.avatarUrl,
    parsed.data.avatarPublicId,
  );
  await invalidateAssigneeBoards(currentUserId);

  return { user };
}

export async function deleteUserAvatarAction() {
  const { userId: currentUserId } = await verifySession();

  const currentUser = await getUserById(currentUserId);
  if (!currentUser) {
    return { error: "User not found" };
  }

  // Delete old avatar from Cloudinary if exists
  if (currentUser.avatarPublicId) {
    await deleteCloudinaryAsset(currentUser.avatarPublicId);
  }

  const user = await updateUserAvatar(currentUserId, null, null);
  await invalidateAssigneeBoards(currentUserId);

  return { user };
}
