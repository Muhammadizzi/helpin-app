import Image from "next/image";
import Link from "next/link";
import { requireRole } from "@/lib/auth/require-role";
import { logoutAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";

export default async function SupervisorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireRole(["supervisor", "admin"]);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b-2 border-primary bg-background">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/supervisor" className="flex items-center gap-2">
            <Image
              src="/branding/sigap-logo.png"
              alt="SIGAP"
              width={36}
              height={36}
              className="size-9"
              priority
            />
            <div className="leading-tight">
              <p className="font-semibold text-primary">SIGAP</p>
              <p className="text-xs text-muted-foreground">Portal Supervisor</p>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {profile.full_name || "Pengguna"}
            </span>
            <form action={logoutAction}>
              <Button type="submit" variant="outline" size="sm">
                Keluar
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}
