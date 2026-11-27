
import Sidebar from "./Sidebar";
import Header from "./Header";
import { Outlet, useLocation } from "react-router-dom";

function AdminLayout({ user, onLogout, session }) {
  const location = useLocation();
  const title = location.pathname.includes("utilisateurs") ? "Users" : location.pathname.includes("camions") ? "Trucks" : location.pathname.includes("remorques") ? "Remorques" : location.pathname.includes("trajets") ? "Trajets" : "Admin Dashboard";
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
      <Sidebar
        role={user.role}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={title} user={user} onLogout={onLogout} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet context={{ session, onLogout }} />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
