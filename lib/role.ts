import "server-only";
import { cookies } from "next/headers";
import { ROLES } from "./constants";
import type { Role } from "./types";

export const ROLE_COOKIE = "demo_role";

export async function getRole(): Promise<Role> {
  const value = (await cookies()).get(ROLE_COOKIE)?.value;
  return (ROLES as readonly string[]).includes(value ?? "") ? (value as Role) : "MARKETING";
}
