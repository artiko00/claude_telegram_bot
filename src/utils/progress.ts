import type { Context } from "grammy";

const MIN_INTERVAL_MS = 2000; // Mínimo 2 segundos entre mensajes

export function createProgressCallback(ctx: Context) {
  let lastSent = 0;

  return async (message: string): Promise<void> => {
    const now = Date.now();
    if (now - lastSent < MIN_INTERVAL_MS) return;

    lastSent = now;
    try {
      await ctx.reply(message);
    } catch {
      // Ignorar errores de envío
    }
  };
}
