
import Sidebar from "./Sidebar";
import Header from "./Header";

function DriverLayout({ user, activeView, onNavigate, onLogout, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
      <Sidebar
        role={user.role}
        activeView={activeView}
        onNavigate={onNavigate}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header title="Driver Dashboard" user={user} onLogout={onLogout} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export default DriverLayout;
