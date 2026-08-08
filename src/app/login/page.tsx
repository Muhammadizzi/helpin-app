import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: PageProps<"/login">) {
  const params = await searchParams;

  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <LoginForm justRegistered={params.registered === "1"} />
    </main>
  );
}
