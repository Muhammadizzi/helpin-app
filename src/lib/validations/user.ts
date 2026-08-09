import { z } from "zod";
import { ROLES } from "@/lib/auth/roles";

export const updateUserRoleSchema = z.object({
  userId: z.uuid("User tidak valid"),
  role: z.enum(ROLES, "Role tidak valid"),
});
