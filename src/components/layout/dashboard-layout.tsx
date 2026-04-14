import { Sidebar } from "./sidebar";
import { BottomNav } from "./bottom-nav";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-surface selection:bg-primary/30">
      <Sidebar />
      <main className="flex-1 lg:ml-72 p-8 lg:p-20 mb-24 lg:mb-0">
        <div className="max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
