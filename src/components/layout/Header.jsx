
function Header({ title, user, onLogout }) {
  const fullName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim();

  return (
    <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          {title}
        </h2>
      </div>

      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <div className="min-w-0 text-right">
          <p className="break-words text-sm font-medium text-slate-800">
            {fullName || "User"}
          </p>
          <p className="text-xs text-slate-500">
            {user?.role === "ADMIN" ? "Administrator" : "Chauffeur"}
          </p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
          {user?.firstName?.charAt(0)?.toUpperCase() || "U"}
        </div>
      </div>
      <button onClick={onLogout} className="shrink-0 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-2 focus:outline-blue-600">Sign out</button>
    </header>
  );
}

export default Header;
