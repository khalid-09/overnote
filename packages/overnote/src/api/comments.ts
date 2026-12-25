import { Schema } from "effect";
import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import {
  Comment,
  CommentId,
  CreateComment,
  UpdateComment,
} from "../domain/comment";
import { CommentNotFound } from "../domain/comment-errors";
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

    HttpApiEndpoint.delete("remove", "/:id", {
      params: { id: CommentId },
      error: CommentNotFound,
    }),
  )
  .middleware(SignedIn)
  .prefix("/comments") {}
