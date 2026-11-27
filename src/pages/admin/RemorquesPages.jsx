import { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext, useParams } from "react-router-dom";
import { createRemorque, getRemorque, getRemorques, updateRemorque } from "../../services/fleetService";
import { ErrorMessage, NotFoundPage } from "../StatusPages";

const emptyRemorque = { registrationNumber: "", type: "", status: "available", currentMileage: 0 };
const panel = "rounded-lg border border-slate-200 bg-white p-5";

function useAdminSession() {
  return useOutletContext();
}

export function RemorquesListPage() {
  const { session, onLogout } = useAdminSession();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    getRemorques(session.accessToken, { signal: controller.signal }).then((data) => {
      if (active) setItems(data.remorques || []);
    }).catch((err) => {
      if (active && err.name !== "AbortError") { setError(err); if (err.status === 401) onLogout(); }
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [session.accessToken, onLogout]);
  return <div className="space-y-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-semibold">Remorques</h1><p className="mt-1 text-sm text-slate-500">Remorques enregistrées dans l’API.</p></div><Link className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white" to="/admin/remorques/nouveau">Nouvelle remorque</Link></div>
    {loading ? <p className={panel}>Chargement…</p> : error ? <div className={panel}><ErrorMessage error={error} /></div> : items.length === 0 ? <p className={panel}>Aucune remorque enregistrée.</p> : <div className="overflow-x-auto rounded-lg border bg-white"><table className="w-full text-left text-sm"><thead className="bg-slate-50"><tr>{["Immatriculation", "Type", "Statut", "Archivage", ""].map((x) => <th key={x} className="p-3">{x}</th>)}</tr></thead><tbody>{items.map((item) => <tr key={item._id} className="border-t"><td className="p-3">{item.registrationNumber}</td><td className="p-3">{item.type}</td><td className="p-3">{item.status}</td><td className="p-3">{item.isArchived ? "Archivée" : "Active"}</td><td className="p-3"><Link className="text-blue-700 underline" to={`/admin/remorques/${item._id}`}>Détail</Link></td></tr>)}</tbody></table></div>}</div>;
}

function RemorqueForm({ initial = emptyRemorque, onSubmit, submitLabel }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const field = (name, label, type = "text") => <label className="block text-sm">{label}<input required={name === "registrationNumber" || name === "type"} type={type} min={type === "number" ? 0 : undefined} value={form[name] ?? ""} onChange={(e) => setForm({ ...form, [name]: type === "number" ? Number(e.target.value) : e.target.value })} className="mt-1 w-full rounded-md border px-3 py-2 focus:outline-2 focus:outline-blue-600" /></label>;
  const submit = async (event) => { event.preventDefault(); setSaving(true); setError(null); try { await onSubmit(form); } catch (err) { setError(err); } finally { setSaving(false); } };
  return <form onSubmit={submit} className={`${panel} max-w-2xl space-y-4`}><h2 className="text-lg font-semibold">{submitLabel}</h2>{field("registrationNumber", "Immatriculation")}{field("type", "Type")}<label className="block text-sm">Statut<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="mt-1 w-full rounded-md border px-3 py-2">{["available", "maintenance", "active"].map((x) => <option key={x}>{x}</option>)}</select></label>{field("currentMileage", "Kilométrage actuel", "number")}<ErrorMessage error={error} /><button disabled={saving} className="rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-50">{saving ? "Enregistrement…" : submitLabel}</button></form>;
}

export function CreateRemorquePage() {
  const { session, onLogout } = useAdminSession(); const navigate = useNavigate();
  return <div className="space-y-4"><Link to="/admin/remorques" className="text-sm text-blue-700 underline">← Retour aux remorques</Link><RemorqueForm submitLabel="Créer la remorque" onSubmit={async (form) => { try { await createRemorque({ registrationNumber: form.registrationNumber, type: form.type, status: form.status, currentMileage: Number(form.currentMileage) }, session.accessToken); navigate("/admin/remorques"); } catch (err) { if (err.status === 401) onLogout(); throw err; } }} /></div>;
}

export function RemorqueDetailPage() {
  const { id } = useParams(); const { session, onLogout } = useAdminSession(); const [loaded, setLoaded] = useState({ id: null, item: null, error: null }); const [actionError, setActionError] = useState(null); const [message, setMessage] = useState("");
  useEffect(() => { const controller = new AbortController(); let active = true; getRemorque(id, session.accessToken, { signal: controller.signal }).then((data) => { if (active) setLoaded({ id, item: data.remorque, error: null }); }).catch((err) => { if (active && err.name !== "AbortError") { setLoaded({ id, item: null, error: err }); if (err.status === 401) onLogout(); } }); return () => { active = false; controller.abort(); }; }, [id, session.accessToken, onLogout]);
  const item = loaded.id === id ? loaded.item : null;
  const error = loaded.id === id ? loaded.error : null;
  if (loaded.id !== id) return <p className={panel}>Chargement…</p>;
  if (error?.status === 404) return <NotFoundPage title="Introuvable" message="Cette remorque n’existe pas." />;
  if (error) return <ErrorMessage error={error} />;
  if (!item) return null;
  const archive = async () => { if (!window.confirm(`Archiver ${item.registrationNumber} ?`)) return; setMessage(""); setActionError(null); try { const data = await updateRemorque(id, { isArchived: true }, session.accessToken); setLoaded({ id, item: data.remorque, error: null }); setMessage("Archivage confirmé par le serveur."); } catch (err) { setActionError(err); if (err.status === 401) onLogout(); } };
  return <div className="space-y-5"><Link to="/admin/remorques" className="text-sm text-blue-700 underline">← Retour aux remorques</Link><section className={panel}><h1 className="text-2xl font-semibold">{item.registrationNumber}</h1><dl className="mt-4 grid gap-3 sm:grid-cols-2">{[["Type", item.type], ["Statut", item.status], ["Kilométrage", item.currentMileage], ["Archivage", item.isArchived ? "Archivée" : "Non archivée"], ["ID", item._id]].map(([k, v]) => <div key={k}><dt className="text-sm text-slate-500">{k}</dt><dd>{v}</dd></div>)}</dl>{message && <p role="status" className="mt-4 text-green-700">{message}</p>}<ErrorMessage error={actionError} /><div className="mt-5 flex flex-wrap gap-3">{!item.isArchived && <button onClick={archive} className="rounded-md border border-amber-600 px-4 py-2 text-amber-800">Archiver</button>}</div></section><h2 className="text-lg font-semibold">Modifier</h2><RemorqueForm key={`${item._id}-${item.updatedAt || "loaded"}`} initial={item} submitLabel="Enregistrer" onSubmit={async (form) => { try { const data = await updateRemorque(id, form, session.accessToken); setLoaded({ id, item: data.remorque, error: null }); setMessage("Modifications confirmées par le serveur."); } catch (err) { if (err.status === 401) onLogout(); throw err; } }} /></div>;
}
