import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { storageMode } from "@/lib/admin/storage";
import { AdminNav } from "@/components/admin/AdminNav";
import { Logo } from "@/components/Logo";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="adm-shell">
      <aside className="adm-side">
        <Link href="/admin" className="adm-brand" aria-label="Admin home">
          <Logo />
        </Link>
        <AdminNav />
        <div className="adm-side-foot">
          <p className={`adm-mode adm-mode-${storageMode}`}>
            <span className="dot" />
            {storageMode === "github"
              ? "Saving to GitHub"
              : storageMode === "local"
                ? "Saving to this computer"
                : "Saving not connected"}
          </p>
        </div>
      </aside>
      <div className="adm-main">{children}</div>
    </div>
  );
}
