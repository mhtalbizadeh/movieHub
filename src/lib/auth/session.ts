import { randomBytes } from "node:crypto";
import type { UserRole } from "@/types";
import { prisma } from "@/lib/prisma";
import { AUTH_TOKEN_TTL_SECONDS } from "./constants";
import { createAuthToken, hashAuthToken, verifyAuthToken } from "./token";

type SessionUser = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
};

type AuthSession = {
  sessionId: string;
  user: SessionUser;
  expiresAt: Date;
};

function generateSessionId() {
  return randomBytes(16).toString("hex");
}

export async function createSessionForUser(input: { userId: number; role: UserRole }) {
  const nowInSeconds = Math.floor(Date.now() / 1000);
  const expiresAt = new Date((nowInSeconds + AUTH_TOKEN_TTL_SECONDS) * 1000);
  const sessionId = generateSessionId();

  const token = createAuthToken({
    sid: sessionId,
    sub: input.userId,
    role: input.role,
    iat: nowInSeconds,
    exp: nowInSeconds + AUTH_TOKEN_TTL_SECONDS,
  });

  await prisma.$executeRaw`
    INSERT INTO [dbo].[Session] ([id], [tokenHash], [userId], [expiresAt], [createdAt])
    VALUES (${sessionId}, ${hashAuthToken(token)}, ${input.userId}, ${expiresAt}, CURRENT_TIMESTAMP)
  `;

  return { token, sessionId, expiresAt };
}

export async function revokeSessionByToken(token: string) {
  const payload = verifyAuthToken(token);

  if (!payload) {
    return;
  }

  await prisma.$executeRaw`
    UPDATE [dbo].[Session]
    SET [revokedAt] = CURRENT_TIMESTAMP
    WHERE [id] = ${payload.sid} AND [revokedAt] IS NULL
  `;
}

export async function getSessionFromToken(token: string): Promise<AuthSession | null> {
  const payload = verifyAuthToken(token);

  if (!payload) {
    return null;
  }

  const rows = await prisma.$queryRaw<
    Array<{
      sessionId: string;
      sessionUserId: number;
      tokenHash: string;
      expiresAt: Date;
      revokedAt: Date | null;
      userId: number;
      userName: string;
      userEmail: string;
      userRole: string;
    }>
  >`
    SELECT TOP (1)
      s.[id] AS [sessionId],
      s.[userId] AS [sessionUserId],
      s.[tokenHash] AS [tokenHash],
      s.[expiresAt] AS [expiresAt],
      s.[revokedAt] AS [revokedAt],
      u.[id] AS [userId],
      u.[name] AS [userName],
      u.[email] AS [userEmail],
      u.[role] AS [userRole]
    FROM [dbo].[Session] s
    INNER JOIN [dbo].[User] u ON u.[id] = s.[userId]
    WHERE s.[id] = ${payload.sid}
  `;

  const session = rows[0];

  if (!session || (session.userRole !== "USER" && session.userRole !== "ADMIN")) {
    return null;
  }

  const isRevoked = session.revokedAt !== null;
  const isExpired = new Date(session.expiresAt).getTime() <= Date.now();
  const belongsToUser = session.sessionUserId === payload.sub;
  const tokenMatches = session.tokenHash === hashAuthToken(token);

  if (isRevoked || isExpired || !belongsToUser || !tokenMatches) {
    return null;
  }

  return {
    sessionId: session.sessionId,
    user: {
      id: session.userId,
      name: session.userName,
      email: session.userEmail,
      role: session.userRole as UserRole,
    },
    expiresAt: new Date(session.expiresAt),
  };
}

export type { AuthSession, SessionUser };
