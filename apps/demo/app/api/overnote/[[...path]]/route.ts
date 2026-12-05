import { toNextJsHandler } from "overnote/next";
import { overnote } from "@/configs/overnote.config";

export const { GET, POST, PATCH, DELETE } = toNextJsHandler(overnote);
