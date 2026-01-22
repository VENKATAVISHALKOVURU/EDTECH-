export * from "./models/auth";
export * from "./models/chat";

import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";
import { relations } from "drizzle-orm";

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  subject: text("subject"), // AI extracted
  topic: text("topic"), // AI extracted
  learningOutcome: text("learning_outcome"), // AI extracted
  type: text("type").notNull(), // class, abl, hackathon, workshop
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  createdById: text("created_by_id").notNull().references(() => users.id),
  status: text("status").default("approved"), // approved, pending (for student proposals)
  qrCode: text("qr_code"), // Unique string for QR
  locationLat: text("location_lat"),
  locationLng: text("location_lng"),
});

export const attendance = pgTable("attendance", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull().references(() => events.id),
  studentId: text("student_id").notNull().references(() => users.id),
  status: text("status").notNull(), // present, absent
  markedAt: timestamp("marked_at").defaultNow(),
});

export const eventsRelations = relations(events, ({ one, many }) => ({
  creator: one(users, {
    fields: [events.createdById],
    references: [users.id],
  }),
  attendances: many(attendance),
}));

export const attendanceRelations = relations(attendance, ({ one }) => ({
  event: one(events, {
    fields: [attendance.eventId],
    references: [events.id],
  }),
  student: one(users, {
    fields: [attendance.studentId],
    references: [users.id],
  }),
}));

export const insertEventSchema = createInsertSchema(events).omit({ id: true });
export const insertAttendanceSchema = createInsertSchema(attendance).omit({ id: true, markedAt: true });

export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Attendance = typeof attendance.$inferSelect;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
