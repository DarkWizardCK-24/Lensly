import { AppShell } from "@/components/layout/app-shell";
import { AuthGuard } from "@/components/auth/auth-guard";
import { ToastProvider } from "@/components/ui";
import { ReportsProvider } from "@/lib/reports";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <ReportsProvider>
        <ToastProvider>
          <AppShell>{children}</AppShell>
        </ToastProvider>
      </ReportsProvider>
    </AuthGuard>
  );
}
