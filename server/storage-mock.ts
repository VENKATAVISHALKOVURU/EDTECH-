import { events, attendance, users, type InsertEvent, type Event, type Attendance, type InsertAttendance, type User } from "@shared/schema";

export interface IStorage {
  // Events
  getEvents(): Promise<Event[]>;
  getEvent(id: number): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: number, updates: Partial<InsertEvent>): Promise<Event>;
  deleteEvent(id: number): Promise<void>;
  
  // Attendance
  markAttendance(data: InsertAttendance): Promise<Attendance>;
  getAttendance(eventId: number): Promise<Attendance[]>;
  getStudentAttendance(studentId: string, eventId: number): Promise<Attendance | undefined>;

  // Users (helper)
  getUser(id: string): Promise<User | undefined>;
}

// Mock in-memory storage for development
class MockStorage implements IStorage {
  private mockEvents: Map<number, Event> = new Map();
  private mockAttendance: Map<number, Attendance> = new Map();
  private eventCounter = 1;
  private attendanceCounter = 1;

  async getEvents(): Promise<Event[]> {
    return Array.from(this.mockEvents.values());
  }

  async getEvent(id: number): Promise<Event | undefined> {
    return this.mockEvents.get(id);
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const id = this.eventCounter++;
    const fullEvent: Event = {
      id,
      ...event,
    } as Event;
    this.mockEvents.set(id, fullEvent);
    return fullEvent;
  }

  async updateEvent(id: number, updates: Partial<InsertEvent>): Promise<Event> {
    const existing = this.mockEvents.get(id);
    if (!existing) throw new Error("Event not found");
    const updated = { ...existing, ...updates } as Event;
    this.mockEvents.set(id, updated);
    return updated;
  }

  async deleteEvent(id: number): Promise<void> {
    this.mockEvents.delete(id);
  }

  async markAttendance(data: InsertAttendance): Promise<Attendance> {
    const id = this.attendanceCounter++;
    const fullAttendance: Attendance = {
      id,
      ...data,
      markedAt: new Date().toISOString(),
    } as Attendance;
    this.mockAttendance.set(id, fullAttendance);
    return fullAttendance;
  }

  async getAttendance(eventId: number): Promise<Attendance[]> {
    return Array.from(this.mockAttendance.values()).filter(
      (a) => a.eventId === eventId
    );
  }

  async getStudentAttendance(
    studentId: string,
    eventId: number
  ): Promise<Attendance | undefined> {
    return Array.from(this.mockAttendance.values()).find(
      (a) => a.studentId === studentId && a.eventId === eventId
    );
  }

  async getUser(id: string): Promise<User | undefined> {
    // Mock user
    return {
      id,
      email: `user-${id}@localhost`,
      firstName: "Mock",
      lastName: "User",
      role: "student",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }
}

export const storage = new MockStorage();
