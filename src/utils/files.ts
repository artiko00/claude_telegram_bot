import type { Context } from "grammy";
import { writeFileSync, mkdirSync } from "fs";

const TEMP_DIR = "/tmp/telegram-bot-files";

mkdirSync(TEMP_DIR, { recursive: true });

export async function downloadFile(ctx: Context, fileId: string, ext: string): Promise<string> {
  const file = await ctx.api.getFile(fileId);
  const filePath = `${TEMP_DIR}/${Date.now()}.${ext}`;

  const url = `https://api.telegram.org/file/bot${ctx.api.token}/${file.file_path}`;
  const response = await fetch(url);
  const buffer = await response.arrayBuffer();

  writeFileSync(filePath, Buffer.from(buffer));
  return filePath;
}

export function getExtension(filename: string | undefined): string {
  if (!filename) return "bin";
  const parts = filename.split(".");
  return parts.length > 1 ? parts.pop()! : "bin";
}
