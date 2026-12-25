import { Schema } from "effect";
import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import { LinkToken } from "../domain/link-token";
import {
  CreatedPasswordReset,
  CreatePasswordReset,
  PasswordResetPreview,
  UsePasswordReset,
} from "../domain/password-reset";
import { LinkNotFound, UserNotFound } from "../domain/people-errors";
import { AdminOnly } from "./admin-only";

export class PasswordResetsApi extends HttpApiGroup.make("passwordResets")
  .add(
    HttpApiEndpoint.post("create", "/", {
      payload: CreatePasswordReset,
      success: CreatedPasswordReset,
      error: UserNotFound,
    }).middleware(AdminOnly),

    HttpApiEndpoint.post("preview", "/preview", {
      payload: Schema.Struct({ token: LinkToken }),
      success: PasswordResetPreview,
      error: LinkNotFound,
    }),

    HttpApiEndpoint.post("use", "/use", {
      payload: UsePasswordReset,
      error: LinkNotFound,
    }),
  )
  .prefix("/password-resets") {}
