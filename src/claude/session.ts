interface Session {
  workingDir: string;
  lastActivity: Date;
  claudeSessionId: string | null;
}

const sessions = new Map<number, Session>();

export function getSession(userId: number): Session {
  if (!sessions.has(userId)) {
    sessions.set(userId, {
      workingDir: process.env.HOME || "/",
      lastActivity: new Date(),
      claudeSessionId: null,
    });
  }
  const session = sessions.get(userId)!;
  session.lastActivity = new Date();
  return session;
}

export function setClaudeSessionId(userId: number, sessionId: string): void {
  const session = getSession(userId);
  session.claudeSessionId = sessionId;
}

export function setWorkingDir(userId: number, dir: string): void {
  const session = getSession(userId);
  session.workingDir = dir;
}

export function resetSession(userId: number): void {
  sessions.delete(userId);
}

export function getSessionInfo(userId: number): string {
  const session = getSession(userId);
  const hasMemory = session.claudeSessionId ? "Sí" : "No";
  return `Dir: ${session.workingDir}\nMemoria: ${hasMemory}\nUltima actividad: ${session.lastActivity.toISOString()}`;
}
