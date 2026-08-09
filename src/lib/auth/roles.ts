export const ROLES = ["customer", "agent", "supervisor", "admin"] as const;

export type Role = (typeof ROLES)[number];

// Halaman utama tiap role setelah login. Juga dipakai requireRole()
// untuk redirect user yang salah masuk area (lihat lib/auth/require-role.ts).
export function roleHomePath(role: string | null | undefined): string {
  switch (role) {
    case "agent":
      return "/agent";
    case "supervisor":
      return "/supervisor";
    case "admin":
      return "/admin";
    default:
      return "/customer";
  }
}
