import { redirect } from "next/navigation";
import { adminPassword, isAdmin } from "@/lib/admin/auth";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/Logo";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  const configured = Boolean(adminPassword());
  const usingDefault = !process.env.ADMIN_PASSWORD && configured;
  return (
    <div className="adm-login">
      <div className="adm-login-card">
        <Logo className="adm-login-logo" />
        <h1>Sign In to the Admin</h1>
        {configured ? (
          <LoginForm hint={usingDefault ? "Running locally: the password is admin." : undefined} />
        ) : (
          <p className="adm-muted">
            The admin isn't set up yet. Add an <code>ADMIN_PASSWORD</code> environment variable in Vercel, then
            redeploy.
          </p>
        )}
      </div>
    </div>
  );
}
