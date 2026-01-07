import { createBot } from "./bot/bot";
import { createHealthServer } from "./server/health";

const bot = createBot();
const health = createHealthServer();

// Iniciar health server
const PORT = Number(process.env.PORT) || 3000;
Bun.serve({
  port: PORT,
  fetch: health.fetch,
});

console.log(`Health server en puerto ${PORT}`);

// Iniciar bot
bot.start({
  onStart: () => console.log("Bot de Telegram iniciado"),
});
