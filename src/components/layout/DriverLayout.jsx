
import Sidebar from "./Sidebar";
import Header from "./Header";
import { Outlet, useLocation } from "react-router-dom";

function DriverLayout({ user, onLogout, session }) {
  const location = useLocation();
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
      <Sidebar
        role={user.role}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={location.pathname.includes("trajets") ? "My trips" : "Driver Dashboard"} user={user} onLogout={onLogout} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet context={{ session, onLogout }} />
        </main>
      </div>
    </div>
  );
}

export default DriverLayout;
