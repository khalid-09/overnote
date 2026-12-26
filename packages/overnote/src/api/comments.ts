import { Schema } from "effect";
import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import {
  Comment,
  CommentId,
  CreateComment,
  UpdateComment,
} from "../domain/comment";
import { CommentNotFound } from "../domain/comment-errors";
import { Forbidden } from "../domain/people-errors";
import { SignedIn } from "./signed-in";

export class CommentsApi extends HttpApiGroup.make("comments")
  .add(
    HttpApiEndpoint.get("list", "/", {
      query: { path: Schema.String },
      success: Schema.Array(Comment),
    }),

    HttpApiEndpoint.post("create", "/", {
      payload: CreateComment,
      success: Comment,
    }),

    HttpApiEndpoint.patch("update", "/:id", {
      params: { id: CommentId },
      payload: UpdateComment,
      success: Comment,
      error: CommentNotFound,
    }),

    // Two endpoints, so pressing the same button twice can't undo it.
    HttpApiEndpoint.post("resolve", "/:id/resolve", {
      params: { id: CommentId },
      success: Comment,
      error: [CommentNotFound, Forbidden],
    }),

    HttpApiEndpoint.post("reopen", "/:id/reopen", {
      params: { id: CommentId },
      success: Comment,
      error: [CommentNotFound, Forbidden],
    }),

    HttpApiEndpoint.delete("remove", "/:id", {
      params: { id: CommentId },
      error: CommentNotFound,
    }),
  )
  .middleware(SignedIn)
  .prefix("/comments") {}
