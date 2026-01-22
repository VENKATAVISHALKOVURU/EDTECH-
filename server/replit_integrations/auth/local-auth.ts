import session from "express-session";
import type { Express, RequestHandler } from "express";
import type { Request } from "express";

// Mock user for local development
const mockUser = {
  id: "local-user-1",
  email: "user@localhost",
  firstName: "Local",
  lastName: "User",
  role: "faculty",
};

export async function setupAuth(app: Express): Promise<void> {
  // Simple session setup without Replit auth
  app.use(
    session({
      secret: "local-dev-secret-key",
      resave: false,
      saveUninitialized: false,
      cookie: { secure: false, httpOnly: true, maxAge: 24 * 60 * 60 * 1000 },
    })
  );

  // Middleware to attach mock user
  app.use((req: Request, res, next) => {
    (req as any).user = mockUser;
    next();
  });
}

export const isAuthenticated: RequestHandler = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
};

export const getSession = (req: Request) => {
  return (req as any).user || mockUser;
};

export const authStorage = {
  async createUser(user: any) {
    return user;
  },
  async getUserById(id: string) {
    return mockUser;
  },
  async getUserByEmail(email: string) {
    return mockUser;
  },
  async updateUser(id: string, updates: any) {
    return { ...mockUser, ...updates };
  },
};
