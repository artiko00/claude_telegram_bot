import type { Context } from "grammy";
import { InputFile } from "grammy";
import { existsSync, statSync } from "fs";
import { toTelegramHTML } from "./formatter";

const MAX_MSG_LENGTH = 4096;
const FILE_REGEX = /\/[^\s:*?"<>|]+\.\w+/gi;
const IMAGE_EXT = ["png", "jpg", "jpeg", "gif", "webp"];
const VIDEO_EXT = ["mp4", "avi", "mov", "webm"];
const AUDIO_EXT = ["mp3", "ogg", "wav", "m4a"];

function getExt(path: string): string {
  return path.split(".").pop()?.toLowerCase() || "";
}

function extractFiles(text: string): string[] {
  const matches = text.match(FILE_REGEX) || [];
  return matches.filter((p) => existsSync(p) && statSync(p).isFile());
}

export async function sendResponse(ctx: Context, text: string): Promise<void> {
  const files = extractFiles(text);
  let cleanText = text;

  for (const filePath of files) {
    const ext = getExt(filePath);
    try {
      if (IMAGE_EXT.includes(ext)) {
        await ctx.replyWithPhoto(new InputFile(filePath));
      } else if (VIDEO_EXT.includes(ext)) {
        await ctx.replyWithVideo(new InputFile(filePath));
      } else if (AUDIO_EXT.includes(ext)) {
        await ctx.replyWithAudio(new InputFile(filePath));
      } else {
        await ctx.replyWithDocument(new InputFile(filePath));
      }
      cleanText = cleanText.replace(filePath, "[archivo enviado]");
    } catch {
      await ctx.reply(`No pude enviar: ${filePath}`);
    }
  }

  const formatted = toTelegramHTML(cleanText);
  if (!formatted.trim()) return;

  for (let i = 0; i < formatted.length; i += MAX_MSG_LENGTH) {
    const chunk = formatted.slice(i, i + MAX_MSG_LENGTH);
    try {
      await ctx.reply(chunk, { parse_mode: "HTML" });
    } catch {
      await ctx.reply(chunk.replace(/<[^>]*>/g, ""));
    }
  }
}
