// Use local auth for development (not running on Replit)
export { setupAuth, isAuthenticated, getSession, authStorage } from "./local-auth";
export type { IAuthStorage } from "./storage";
export { registerAuthRoutes } from "./routes";
