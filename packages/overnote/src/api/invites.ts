import { Schema } from "effect";
import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import {
  AcceptInvite,
  CreatedInvite,
  CreateInvite,
  Invite,
  InviteId,
  InvitePreview,
} from "../domain/invite";
import { LinkToken } from "../domain/link-token";
import {
  EmailTaken,
  InviteNotFound,
  LinkNotFound,
} from "../domain/people-errors";
import { AdminOnly } from "./admin-only";

export class InvitesApi extends HttpApiGroup.make("invites")
  .add(
    HttpApiEndpoint.get("list", "/", {
      success: Schema.Array(Invite),
    }).middleware(AdminOnly),

    HttpApiEndpoint.post("create", "/", {
      payload: CreateInvite,
      success: CreatedInvite,
    }).middleware(AdminOnly),

    HttpApiEndpoint.delete("remove", "/:id", {
      params: { id: InviteId },
      error: InviteNotFound,
    }).middleware(AdminOnly),

    // The token is in the body, because URLs end up in server logs.
    HttpApiEndpoint.post("preview", "/preview", {
      payload: Schema.Struct({ token: LinkToken }),
      success: InvitePreview,
      error: LinkNotFound,
    }),

    HttpApiEndpoint.post("accept", "/accept", {
      payload: AcceptInvite,
      error: [LinkNotFound, EmailTaken],
    }),
  )
  .prefix("/invites") {}
