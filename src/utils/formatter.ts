// Convierte tabla markdown a lista legible
function tableToList(table: string): string {
  const lines = table.trim().split("\n");
  const headers: string[] = [];
  const rows: string[][] = [];

  for (const line of lines) {
    if (line.includes("---")) continue;
    const cells = line.split("|").map((c) => c.trim()).filter(Boolean);
    if (headers.length === 0) {
      headers.push(...cells);
    } else {
      rows.push(cells);
    }
  }

  return rows
    .map((row) => {
      const items = row.map((cell, i) => `${headers[i]}: ${cell}`);
      return `• ${items.join(" | ")}`;
    })
    .join("\n");
}

// Convierte markdown de Claude a HTML de Telegram
export function toTelegramHTML(text: string): string {
  // Primero convertir tablas a listas
  const tableRegex = /\|[^\n]+\|[\s\S]*?\n(?=\n|$)/g;
  let result = text.replace(tableRegex, (match) => {
    if (match.includes("---")) {
      return tableToList(match) + "\n";
    }
    return match;
  });

  result = result
    // Escapar caracteres HTML
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    // Code blocks (```)
    .replace(/```(\w*)\n([\s\S]*?)```/g, "<pre>$2</pre>")
    // Inline code (`)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    // Bold (**text** o __text__)
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/__(.+?)__/g, "<b>$1</b>")
    // Italic (*text* o _text_)
    .replace(/\*(.+?)\*/g, "<i>$1</i>")
    .replace(/_(.+?)_/g, "<i>$1</i>")
    // Strikethrough (~~text~~)
    .replace(/~~(.+?)~~/g, "<s>$1</s>")
    // Links [text](url)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  return result;
}
