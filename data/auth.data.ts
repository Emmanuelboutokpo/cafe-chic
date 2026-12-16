import type { AuthUser } from "@/types/cafe";

export const demoStaffCredentials: Array<{
  email: string;
  password: string;
  user: AuthUser;
}> = [
  {
    email: "admin@cafechic.bj",
    password: "admin123",
    user: {
      id: "demo-admin",
      name: "Administrateur Café Chic",
      email: "admin@cafechic.bj",
      role: "admin",
    },
  },
  {
    email: "service@cafechic.bj",
    password: "service123",
    user: {
      id: "demo-server",
      name: "Personnel de service",
      email: "service@cafechic.bj",
      role: "server",
    },
  },
];
