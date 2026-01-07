import { Bot } from "grammy";
import { env } from "../config/env";
import {
  handleNew,
  handleStatus,
  handleCd,
  handleMessage,
  handlePhoto,
  handleDocument,
  handleVoice,
  handleAudio,
  handleVideo,
} from "./handlers";

export function createBot(): Bot {
  const bot = new Bot(env.TELEGRAM_BOT_TOKEN);

  bot.use(async (ctx, next) => {
    const userId = ctx.from?.id;
    if (userId !== env.ALLOWED_USER_ID) {
      await ctx.reply("No autorizado.");
      return;
    }
    await next();
  });

  bot.command("new", handleNew);
  bot.command("status", handleStatus);
  bot.command("cd", handleCd);
  bot.command("start", (ctx) => ctx.reply("Bot listo. Envia texto, fotos, documentos o audio."));

  bot.on("message:photo", handlePhoto);
  bot.on("message:document", handleDocument);
  bot.on("message:voice", handleVoice);
  bot.on("message:audio", handleAudio);
  bot.on("message:video", handleVideo);
  bot.on("message:text", handleMessage);

  return bot;
}
