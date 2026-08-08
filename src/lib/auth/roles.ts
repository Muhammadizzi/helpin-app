export type Role = "customer" | "agent" | "supervisor" | "admin";

// Halaman utama tiap role setelah login. Dipakai lagi di Tahap 3
// (RBAC routing guard) untuk redirect user yang salah masuk area.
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
