export type Role = "admin" | "user";
export const isAdmin = (role?: string | null) => role === "admin";
