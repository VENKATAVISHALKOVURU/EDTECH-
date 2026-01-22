import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage-mock";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { api } from "@shared/routes";
import { z } from "zod";
import { getGeminiModel } from "./ai-client";
import { randomUUID } from "crypto";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Events API
  app.get(api.events.list.path, async (req, res) => {
    const events = await storage.getEvents();
    res.json(events);
  });

  app.get(api.events.get.path, async (req, res) => {
    const event = await storage.getEvent(Number(req.params.id));
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  });

  app.post(api.events.create.path, async (req, res) => {
    try {
      const input = api.events.create.input.parse(req.body);
      const event = await storage.createEvent(input);
      res.status(201).json(event);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.put(api.events.update.path, async (req, res) => {
    try {
      const input = api.events.update.input.parse(req.body);
      const event = await storage.updateEvent(Number(req.params.id), input);
      res.json(event);
    } catch (err) {
      res.status(400).json({ message: "Validation error" });
    }
  });

  app.patch(api.events.approve.path, async (req, res) => {
    const event = await storage.updateEvent(Number(req.params.id), { status: "approved" });
    res.json(event);
  });

  app.post(api.events.generateQr.path, async (req, res) => {
    const qrCode = randomUUID();
    await storage.updateEvent(Number(req.params.id), { qrCode });
    res.json({ qrCode });
  });

  // Attendance API
  app.post(api.attendance.mark.path, async (req, res) => {
    try {
      const { eventId, qrCode, lat, lng } = api.attendance.mark.input.parse(req.body);
      
      const event = await storage.getEvent(eventId);
      if (!event) return res.status(404).json({ message: "Event not found" });
      
      if (event.qrCode !== qrCode) {
        return res.status(400).json({ message: "Invalid QR Code" });
      }

      // Geo-location check (Mock logic: assume college is at 0,0 for now, or just log it)
      // Real implementation would check distance(lat, lng, collegeLat, collegeLng) < radius
      
      // Get user from session (req.user)
      const user = req.user as any;
      if (!user) return res.status(401).json({ message: "Unauthorized" });

      const existing = await storage.getStudentAttendance(user.claims.sub, eventId);
      if (existing) return res.json(existing);

      const record = await storage.markAttendance({
        eventId,
        studentId: user.claims.sub,
        status: "present",
      });
      res.json(record);
    } catch (err) {
      res.status(400).json({ message: "Validation error" });
    }
  });

  app.get(api.attendance.list.path, async (req, res) => {
    const records = await storage.getAttendance(Number(req.params.eventId));
    res.json(records);
  });

  // AI API
  app.post(api.ai.parseEvent.path, async (req, res) => {
    try {
      const { description } = req.body;
      const model = getGeminiModel();
      const result = await model.generateContent(
        `Extract event details from this description and return ONLY valid JSON with keys: subject, topic, learningOutcome, title, type (class, abl, hackathon, workshop). Description: ${description}`
      );
      const content = result.response.text();
      // Parse JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      const parsedResult = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
      res.json(parsedResult);
    } catch (err) {
      res.status(500).json({ message: "AI processing failed" });
    }
  });

  app.post(api.ai.reviewSession.path, async (req, res) => {
    try {
      const { rating } = req.body; // In real app, fetch event details using eventId
      const model = getGeminiModel();
      const result = await model.generateContent(
        `Review a class session with rating: ${rating}. Return ONLY valid JSON with keys: summary, riskLevel, improvements.`
      );
      const content = result.response.text();
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      const parsedResult = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
      res.json(parsedResult);
    } catch (err) {
      res.status(500).json({ message: "AI processing failed" });
    }
  });

  // Seed Data
  const existingEvents = await storage.getEvents();
  if (existingEvents.length === 0) {
    console.log("Seeding data...");
    // We can't easily seed users because of Auth, but we can seed events linked to a placeholder ID
    // or just wait for users to be created.
    // Actually, let's create a dummy user for the events if needed, or just use a random UUID.
    // But foreign key constraint might fail.
    // I'll skip seeding for now or handle it carefully.
    // Replit Auth users are created on login.
    // I'll leave it empty for now, user can create events.
  }

  return httpServer;
}
