import type { Context } from "grammy";
import { executeClaudeCommand } from "../claude/executor";
import { resetSession, setWorkingDir, getSessionInfo } from "../claude/session";
import { sendResponse } from "../utils/sender";
import { downloadFile, getExtension } from "../utils/files";
import { createProgressCallback } from "../utils/progress";

export async function handleNew(ctx: Context): Promise<void> {
  const userId = ctx.from?.id;
  if (!userId) return;
  resetSession(userId);
  await ctx.reply("Nueva sesion iniciada.");
}

export async function handleStatus(ctx: Context): Promise<void> {
  const userId = ctx.from?.id;
  if (!userId) return;
  await ctx.reply(`Estado:\n${getSessionInfo(userId)}`);
}

export async function handleCd(ctx: Context): Promise<void> {
  const userId = ctx.from?.id;
  if (!userId) return;
  const path = (ctx.message?.text || "").replace("/cd", "").trim();
  if (!path) {
    await ctx.reply("Uso: /cd <ruta>");
    return;
  }
  setWorkingDir(userId, path);
  await ctx.reply(`Directorio cambiado a: ${path}`);
}

export async function handleMessage(ctx: Context): Promise<void> {
  const userId = ctx.from?.id;
  const text = ctx.message?.text;
  if (!userId || !text) return;

  await ctx.reply("⏳ Procesando...");
  const onProgress = createProgressCallback(ctx);
  const response = await executeClaudeCommand(userId, text, onProgress);
  await sendResponse(ctx, response);
}

export async function handlePhoto(ctx: Context): Promise<void> {
  const userId = ctx.from?.id;
  const photos = ctx.message?.photo;
  const caption = ctx.message?.caption || "Analiza esta imagen";
  if (!userId || !photos?.length) return;

  await ctx.reply("⏳ Procesando imagen...");
  const fileId = photos[photos.length - 1].file_id;
  const filePath = await downloadFile(ctx, fileId, "jpg");
  const prompt = `Lee la imagen en ${filePath} y ${caption}`;
  const onProgress = createProgressCallback(ctx);
  const response = await executeClaudeCommand(userId, prompt, onProgress);
  await sendResponse(ctx, response);
}

export async function handleDocument(ctx: Context): Promise<void> {
  const userId = ctx.from?.id;
  const doc = ctx.message?.document;
  const caption = ctx.message?.caption || "Analiza este archivo";
  if (!userId || !doc) return;

  await ctx.reply("⏳ Procesando documento...");
  const ext = getExtension(doc.file_name);
  const filePath = await downloadFile(ctx, doc.file_id, ext);
  const prompt = `Lee el archivo ${filePath} y ${caption}`;
  const onProgress = createProgressCallback(ctx);
  const response = await executeClaudeCommand(userId, prompt, onProgress);
  await sendResponse(ctx, response);
}

export async function handleVoice(ctx: Context): Promise<void> {
  const userId = ctx.from?.id;
  const voice = ctx.message?.voice;
  if (!userId || !voice) return;

  await ctx.reply("⏳ Procesando audio...");
  const filePath = await downloadFile(ctx, voice.file_id, "ogg");
  const prompt = `Hay un archivo de audio en ${filePath}. Transcribelo si puedes o describe que contiene.`;
  const onProgress = createProgressCallback(ctx);
  const response = await executeClaudeCommand(userId, prompt, onProgress);
  await sendResponse(ctx, response);
}

export async function handleAudio(ctx: Context): Promise<void> {
  const userId = ctx.from?.id;
  const audio = ctx.message?.audio;
  const caption = ctx.message?.caption || "Analiza este audio";
  if (!userId || !audio) return;

  await ctx.reply("⏳ Procesando audio...");
  const ext = getExtension(audio.file_name);
  const filePath = await downloadFile(ctx, audio.file_id, ext);
  const prompt = `Hay un archivo de audio en ${filePath}. ${caption}`;
  const onProgress = createProgressCallback(ctx);
  const response = await executeClaudeCommand(userId, prompt, onProgress);
  await sendResponse(ctx, response);
}

export async function handleVideo(ctx: Context): Promise<void> {
  const userId = ctx.from?.id;
  const video = ctx.message?.video;
  const caption = ctx.message?.caption || "Analiza este video";
  if (!userId || !video) return;

  await ctx.reply("⏳ Procesando video...");
  const filePath = await downloadFile(ctx, video.file_id, "mp4");
  const prompt = `Hay un video en ${filePath}. ${caption}`;
  const onProgress = createProgressCallback(ctx);
  const response = await executeClaudeCommand(userId, prompt, onProgress);
  await sendResponse(ctx, response);
}
