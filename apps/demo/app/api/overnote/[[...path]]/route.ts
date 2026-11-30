import { toNextJsHandler } from "overnote/next";
import { overnote } from "@/lib/overnote";

export const { GET, POST, PATCH, DELETE } = toNextJsHandler(overnote);
