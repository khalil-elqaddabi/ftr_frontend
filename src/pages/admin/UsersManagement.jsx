import { useState } from "react";

const emptyUser = { firstName: "", lastName: "", email: "", password: "" };

function UsersManagement({ users, selectedUser, loading, error, onRefresh, onSelectUser, onCreate, onStatusChange }) {
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState(emptyUser);
  const [actionError, setActionError] = useState("");
  const [saving, setSaving] = useState(false);
  const shownUsers = users.filter((user) => filter === "all" || user.role === filter || (filter === "active" && user.isActive) || (filter === "suspended" && !user.isActive));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setActionError("");
    try {
      await onCreate(form);
      setForm(emptyUser);
    } catch (submitError) {
      setActionError(submitError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-semibold text-slate-800">Users</h1><p className="mt-1 text-sm text-slate-500">Manage registered Admins and Chauffeurs.</p></div>
        <button onClick={onRefresh} className="rounded-md border border-slate-300 px-4 py-2 text-sm hover:bg-white focus:outline-2 focus:outline-blue-600">Refresh list</button>
      </div>
      <form onSubmit={handleSubmit} className="grid min-w-0 gap-3 rounded-lg border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-5">
        <h2 className="font-semibold text-slate-800 sm:col-span-2 lg:col-span-5">Add a Chauffeur</h2>
        {[["firstName", "First name", "text"], ["lastName", "Last name", "text"], ["email", "Email", "email"], ["password", "Temporary password", "password"]].map(([name, label, type]) => <label key={name} className="min-w-0 text-sm text-slate-700">{label}<input required type={type} value={form[name]} onChange={(event) => setForm({ ...form, [name]: event.target.value })} className="mt-1 w-full min-w-0 rounded-md border border-slate-300 px-3 py-2 focus:outline-2 focus:outline-blue-600" /></label>)}
        <div className="flex items-end"><button disabled={saving} className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-2 focus:outline-blue-600 disabled:opacity-50">{saving ? "Saving…" : "Create Chauffeur"}</button></div>
        {actionError && <p role="alert" className="text-sm text-red-700 sm:col-span-2 lg:col-span-5">{actionError}</p>}
      </form>
      <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(250px,1fr)]">
        <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4"><h2 className="font-semibold text-slate-800">Directory</h2><label className="text-sm">Filter <select value={filter} onChange={(event) => setFilter(event.target.value)} className="ml-2 rounded border border-slate-300 px-2 py-1 focus:outline-2 focus:outline-blue-600"><option value="all">All users</option><option value="ADMIN">Admins</option><option value="CHAUFFEUR">Chauffeurs</option><option value="active">Active</option><option value="suspended">Suspended</option></select></label></div>
          {loading ? <p className="p-6 text-sm text-slate-500">Loading users…</p> : error ? <p role="alert" className="p-6 text-sm text-red-700">{error}</p> : shownUsers.length === 0 ? <p className="p-6 text-sm text-slate-500">No users found.</p> : <ul className="divide-y divide-slate-100">{shownUsers.map((user) => {
            const userId = user._id || user.id;
            const selected = (selectedUser?._id || selectedUser?.id) === userId;
            return <li key={userId} className={`flex min-w-0 flex-wrap items-center justify-between gap-3 p-4 ${selected ? "bg-blue-50" : ""}`}>
              <button type="button" aria-pressed={selected} onClick={() => onSelectUser(userId)} className="min-w-0 flex-1 rounded text-left focus:outline-2 focus:outline-blue-600"><span className="block break-words font-medium text-slate-800">{user.firstName} {user.lastName}</span><span className="mt-1 block break-all text-sm text-slate-500">{user.email}</span><span className="mt-1 block text-xs text-slate-500">{user.role} · {user.isActive ? "Active" : "Suspended"}</span></button>
              {user.role === "CHAUFFEUR" && <button type="button" onClick={() => onStatusChange(user)} className="shrink-0 rounded px-2 py-1 text-sm font-medium text-blue-700 underline focus:outline-2 focus:outline-blue-600">{user.isActive ? "Suspend" : "Reactivate"}</button>}
            </li>;
          })}</ul>}
        </section>
        <aside aria-live="polite" className="min-w-0 rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-800">User details</h2>
          {selectedUser ? <dl className="mt-4 space-y-3 text-sm"><div><dt className="text-slate-500">Name</dt><dd className="break-words font-medium text-slate-800">{selectedUser.firstName} {selectedUser.lastName}</dd></div><div><dt className="text-slate-500">Email</dt><dd className="break-all font-medium text-slate-800">{selectedUser.email}</dd></div><div><dt className="text-slate-500">Role</dt><dd className="font-medium text-slate-800">{selectedUser.role}</dd></div><div><dt className="text-slate-500">Status</dt><dd className="font-medium text-slate-800">{selectedUser.isActive ? "Active" : "Suspended"}</dd></div></dl> : <p className="mt-4 text-sm text-slate-500">Select a user to see the details.</p>}
        </aside>
      </div>
    </div>
  );
}

export default UsersManagement;
