import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import type { Express, Request, Response } from "express";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";

function getQueryParam(req: Request, key: string): string | undefined {
  const value = req.query[key];
  return typeof value === "string" ? value : undefined;
}

export function registerOAuthRoutes(app: Express) {
  // -----------------------------
  // 1. Login route: redirects to OAuth server
  // -----------------------------
  app.get("/api/oauth/login", (req: Request, res: Response) => {
    const oauthUrl = `${process.env.OAUTH_SERVER_URL}/authorize?response_type=code&client_id=casting_factory&redirect_uri=${encodeURIComponent(
      "http://localhost:3000/api/oauth/callback"
    )}&state=123`;

    res.redirect(oauthUrl);
  });

  // -----------------------------
  // 2. OAuth callback route
  // -----------------------------
  app.get("/api/oauth/callback", async (req: Request, res: Response) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");

    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }

    try {
      // Exchange code for token
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);

      // Fetch user info from OAuth server
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);

      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }

      // Upsert user in local DB
      await db.upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
        lastSignedIn: new Date(),
      });

      // Create session token
      const sessionToken = await sdk.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS,
      });

      // Set cookie (for local dev)
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS,
        httpOnly: true,
        secure: false,      // false for localhost HTTP
        sameSite: "lax",    // allows cross-port redirects
      });

      // Redirect to frontend
      res.redirect(302, "/");
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      res.status(500).json({ error: "OAuth callback failed" });
    }
  });
}
