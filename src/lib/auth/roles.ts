export type Role = "customer" | "agent" | "supervisor" | "admin";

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
