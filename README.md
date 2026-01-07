# Claude Telegram Bot

Bot de Telegram que conecta con Claude Code para control completo de tu sistema Linux.

## Características

- **Chat con Claude** - Envía mensajes de texto y recibe respuestas de Claude
- **Análisis de imágenes** - Envía fotos para que Claude las analice
- **Procesamiento de documentos** - Envía PDFs, código u otros archivos
- **Transcripción de audio** - Envía notas de voz o audio (requiere MCP ElevenLabs)
- **Generación de audio** - Claude puede generar audio con text-to-speech
- **Screenshots** - Claude puede tomar capturas de pantalla con Playwright/Chrome DevTools
- **Control del sistema** - Ejecutar comandos, monitorear procesos, gestionar servicios
- **Memoria de conversación** - Claude recuerda el contexto entre mensajes
- **Progreso en tiempo real** - Muestra qué herramienta está usando Claude

## Requisitos

- Linux (Ubuntu/Pop!_OS)
- [Bun](https://bun.sh)
- [Claude Code CLI](https://docs.anthropic.com/en/docs/claude-code)
- Node.js (para MCP servers opcionales)

## Instalación

```bash
git clone https://github.com/tu-usuario/claude-telegram-bot.git
cd claude-telegram-bot
bun install

cp .env.example .env
# Editar .env con tu token y user ID

chmod +x install.sh
./install.sh
```

## Configuración

Editar archivo `.env`:

```env
TELEGRAM_BOT_TOKEN=tu_token_de_botfather
ALLOWED_USER_ID=tu_telegram_user_id
```

### Variables opcionales

| Variable | Descripción | Default |
|----------|-------------|---------|
| `WORKING_DIR` | Directorio de trabajo inicial | `$HOME` |
| `PORT` | Puerto del health server | `3000` |
| `CLAUDE_PATH` | Ruta al ejecutable de Claude | `$HOME/.claude/local/claude` |
| `CLAUDE_PLUGINS_DIR` | Directorio de plugins | - |
| `CLAUDE_TIMEOUT_MS` | Timeout de comandos | `300000` (5 min) |

## Comandos

| Comando | Descripción |
|---------|-------------|
| `/start` | Iniciar bot |
| `/new` | Nueva sesión (borra memoria) |
| `/status` | Ver estado |
| `/cd <ruta>` | Cambiar directorio |

## MCP Servers (Opcionales)

- **Playwright** - Automatización de navegador
- **Chrome DevTools** - Control de Chrome
- **Context7** - Documentación actualizada
- **ElevenLabs** - Text-to-speech y transcripción

## Archivos Generados

Claude guarda archivos automáticamente en:
- Audio: `~/Music/`
- Imágenes: `~/Pictures/`
- Documentos: `~/Documents/`
- Videos: `~/Videos/`

## Gestión del Servicio

```bash
sudo systemctl status claude-telegram-bot
sudo systemctl restart claude-telegram-bot
journalctl -u claude-telegram-bot -f
```

## Licencia

MIT
