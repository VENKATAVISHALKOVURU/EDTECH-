import { create } from "zustand";
import { persist } from "zustand/middleware";

type Role = "faculty" | "student" | null;

interface RoleState {
  role: Role;
  setRole: (role: Role) => void;
}

export const useRole = create<RoleState>()(
  persist(
    (set) => ({
      role: null,
      setRole: (role) => set({ role }),
    }),
    {
      name: "classroom-role",
    }
  )
);
