import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import { CreateReply, Reply, ReplyId, UpdateReply } from "../domain/comment";
import { CommentNotFound, ReplyNotFound } from "../domain/comment-errors";
import { SignedIn } from "./signed-in";

export class RepliesApi extends HttpApiGroup.make("replies")
  .add(
    HttpApiEndpoint.post("create", "/", {
      payload: CreateReply,
      success: Reply,
      error: CommentNotFound,
    }),

    HttpApiEndpoint.patch("update", "/:id", {
      params: { id: ReplyId },
      payload: UpdateReply,
      success: Reply,
      error: ReplyNotFound,
    }),

    HttpApiEndpoint.delete("remove", "/:id", {
      params: { id: ReplyId },
      error: ReplyNotFound,
    }),
  )
  .middleware(SignedIn)
  .prefix("/replies") {}
