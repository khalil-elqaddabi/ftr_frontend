import { NavLink } from "react-router-dom";

function Sidebar({ role }) {
  const links = role === "ADMIN"
    ? [["/admin", "Overview", true], ["/admin/camions", "Trucks"], ["/admin/utilisateurs", "Users"], ["/admin/remorques", "Remorques"], ["/admin/trajets", "Trajets"]]
    : [["/chauffeur", "Overview", true], ["/chauffeur/trajets", "My trips"]];
  return <aside className="flex w-full shrink-0 flex-col border-r border-slate-800 bg-[#111827] text-slate-300 md:min-h-screen md:w-60">
    <div className="flex h-16 items-center border-b border-slate-800 px-6"><h1 className="text-lg font-semibold text-white">FleetTrack<span className="text-blue-500">PRO</span></h1></div>
    <div className="px-4 py-7"><p className="mb-3 px-3 text-xs font-medium uppercase tracking-wider text-slate-500">Workspace</p><nav className="space-y-1">{links.map(([to, label, end]) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `block rounded-md px-3 py-2.5 text-sm ${isActive ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}>{label}</NavLink>)}</nav></div>
    <div className="mt-auto border-t border-slate-800 px-6 py-4"><p className="text-xs text-slate-500">Account type</p><p className="mt-1 text-sm font-medium text-white">{role === "ADMIN" ? "Administrator" : "Chauffeur"}</p></div>
  </aside>;
}
export default Sidebar;
