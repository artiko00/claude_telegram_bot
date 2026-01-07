import { spawn } from "bun";
import { getSession, setClaudeSessionId } from "./session";

const HOME = process.env.HOME || "/tmp";
const TIMEOUT_MS = Number(process.env.CLAUDE_TIMEOUT_MS) || 300000;
const CLAUDE_PATH = process.env.CLAUDE_PATH || `${HOME}/.claude/local/claude`;
const PLUGINS_DIR = process.env.CLAUDE_PLUGINS_DIR || "";

const FILE_INSTRUCTIONS = `Cuando generes archivos, guárdalos en estas carpetas:
- Audio/música: ${HOME}/Music/
- Imágenes/screenshots: ${HOME}/Pictures/
- Documentos/PDFs: ${HOME}/Documents/
- Videos: ${HOME}/Videos/`;

const TOOL_NAMES: Record<string, string> = {
  Read: "Leyendo archivo",
  Write: "Escribiendo archivo",
  Edit: "Editando archivo",
  Bash: "Ejecutando comando",
  Glob: "Buscando archivos",
  Grep: "Buscando en código",
  WebFetch: "Obteniendo página web",
  WebSearch: "Buscando en internet",
  mcp__playwright__browser_snapshot: "Capturando página",
  mcp__playwright__browser_navigate: "Navegando",
  mcp__ElevenLabs__text_to_speech: "Generando audio",
  mcp__ElevenLabs__speech_to_text: "Transcribiendo audio",
};

type ProgressCallback = (message: string) => Promise<void>;

export async function executeClaudeCommand(
  userId: number,
  prompt: string,
  onProgress?: ProgressCallback
): Promise<string> {
  const session = getSession(userId);

  const args = [
    "-p",
    "--verbose",
    "--permission-mode",
    "bypassPermissions",
    "--output-format",
    "stream-json",
    "--append-system-prompt",
    FILE_INSTRUCTIONS,
  ];

  if (PLUGINS_DIR) {
    args.push("--plugin-dir", PLUGINS_DIR);
  }

  if (session.claudeSessionId) {
    args.push("--resume", session.claudeSessionId);
  }

  args.push("--", prompt);

  const proc = spawn([CLAUDE_PATH, ...args], {
    cwd: session.workingDir,
    stdout: "pipe",
    stderr: "pipe",
    env: { ...process.env },
  });

  let killed = false;
  const timeoutId = setTimeout(() => {
    killed = true;
    proc.kill();
  }, TIMEOUT_MS);

  let result = "";
  let lastTool = "";

  try {
    const reader = proc.stdout.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const event = JSON.parse(line);
          await processEvent(event, userId, onProgress, lastTool, (tool) => {
            lastTool = tool;
          });
          if (event.type === "result") {
            result = event.result || "";
            if (event.subtype === "error") {
              result = `Error: ${result}`;
            }
          }
        } catch {
          // Línea no es JSON válido, ignorar
        }
      }
    }

    clearTimeout(timeoutId);
    const exitCode = await proc.exited;

    if (killed) {
      return "⏱️ Timeout: el comando tardó demasiado.";
    }

    if (exitCode !== 0 && !result) {
      const stderr = await new Response(proc.stderr).text();
      return `Error (código ${exitCode}): ${stderr || "sin detalles"}`;
    }

    return result || "Comando ejecutado sin salida.";
  } catch (error) {
    clearTimeout(timeoutId);
    return `Error ejecutando comando: ${error}`;
  }
}

async function processEvent(
  event: Record<string, unknown>,
  userId: number,
  onProgress?: ProgressCallback,
  lastTool?: string,
  setLastTool?: (tool: string) => void
): Promise<void> {
  if (event.type === "system" && event.session_id) {
    setClaudeSessionId(userId, event.session_id as string);
  }

  if (event.type === "assistant" && event.message && onProgress) {
    const message = event.message as { content?: Array<{ type: string; name?: string }> };
    const toolUse = message.content?.find((c) => c.type === "tool_use");
    if (toolUse?.name && toolUse.name !== lastTool) {
      const toolName = TOOL_NAMES[toolUse.name] || toolUse.name;
      await onProgress(`🔧 ${toolName}...`);
      setLastTool?.(toolUse.name);
    }
  }
}
