# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Comandos

```bash
# Desarrollo (hot reload)
bun run dev

# Producción
bun run start

# Servicio systemd
sudo systemctl status claude-telegram-bot
sudo systemctl restart claude-telegram-bot
journalctl -u claude-telegram-bot -f
```

## Arquitectura

Bot de Telegram que actúa como interfaz para Claude Code CLI.

```
src/
├── index.ts           # Entry point: inicia bot + health server
├── config/env.ts      # Validación de env vars con Zod
├── bot/
│   ├── bot.ts         # Configuración grammY + middleware auth
│   └── handlers.ts    # Handlers por tipo de mensaje
├── claude/
│   ├── session.ts     # Estado de sesión por usuario (incluye memoria)
│   └── executor.ts    # Ejecución de Claude Code CLI con streaming
├── server/health.ts   # Health endpoint con Hono
└── utils/
    ├── files.ts       # Descarga archivos de Telegram
    ├── sender.ts      # Envío de respuestas + archivos
    ├── formatter.ts   # Markdown → HTML para Telegram
    └── progress.ts    # Callback de progreso en tiempo real
```

### Flujo de datos

1. Usuario envía mensaje/archivo a Telegram
2. Middleware valida `ALLOWED_USER_ID`
3. Handler descarga archivo (si aplica) a `/tmp/telegram-bot-files/`
4. `executor.ts` ejecuta Claude Code CLI con streaming (`--output-format stream-json`)
5. Eventos de progreso se envían al usuario en tiempo real
6. `sender.ts` detecta rutas de archivos en respuesta y los envía

### Dependencias principales

- **grammY**: API de Telegram
- **Hono**: Health server HTTP
- **Zod**: Validación de configuración

## Variables de entorno

Ver `.env.example` para lista completa.

Requeridas:
- `TELEGRAM_BOT_TOKEN` - Token de BotFather
- `ALLOWED_USER_ID` - ID numérico del usuario autorizado

## Rutas de archivos generados

Claude guarda archivos en carpetas organizadas:
- Audio: `~/Music/`
- Imágenes: `~/Pictures/`
- Documentos: `~/Documents/`
- Videos: `~/Videos/`
