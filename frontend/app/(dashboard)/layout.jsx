import DashboardSidebar from '../../components/dashboard-sidebar';
import DashboardHeader from '../../components/dashboard-header';

export default function DashboardLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-dark-bg text-dark-text">
      <DashboardSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader />
        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
