function AdminDashboard({ onNavigate, stats, error }) {
  const cards = [
    { label: "Total Trucks", value: stats?.trucks, note: "Active fleet vehicles" },
    { label: "Active Trips", value: stats?.trips, note: "Currently in progress" },
    { label: "Drivers", value: stats?.drivers, note: "Registered chauffeurs" },
    { label: "Maintenance", value: stats?.maintenance, note: "Open maintenance records" },
  ];
  return <div className="space-y-8">
    <section><h1 className="text-2xl font-semibold text-slate-800">Overview</h1><p className="mt-1 text-sm text-slate-500">Fleet operations at a glance.</p></section>
    {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">Dashboard data could not be loaded: {error}</p>}
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map((card) => <div key={card.label} className="rounded-lg border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">{card.label}</p><p className="mt-3 text-3xl font-semibold text-slate-800">{card.value ?? "—"}</p><p className="mt-2 text-xs text-slate-400">{card.note}</p></div>)}</section>
    <section><h2 className="mb-4 text-base font-semibold text-slate-800">Management</h2><div className="grid grid-cols-1 gap-4 md:grid-cols-2"><button onClick={() => onNavigate("trucks")} className="rounded-lg border border-slate-200 bg-white p-5 text-left transition hover:border-blue-300 focus:outline-2 focus:outline-blue-600"><h3 className="font-medium text-slate-800">Fleet management</h3><p className="mt-1 text-sm text-slate-500">View and manage registered trucks.</p><span className="mt-4 inline-block text-sm font-medium text-blue-600">View trucks →</span></button><button onClick={() => onNavigate("users")} className="rounded-lg border border-slate-200 bg-white p-5 text-left transition hover:border-blue-300 focus:outline-2 focus:outline-blue-600"><h3 className="font-medium text-slate-800">User management</h3><p className="mt-1 text-sm text-slate-500">View and manage Chauffeur accounts.</p><span className="mt-4 inline-block text-sm font-medium text-blue-600">View users →</span></button></div></section>
  </div>;
}
export default AdminDashboard;
