import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useOutletContext, useParams } from "react-router-dom";
import { createTrajet, getMyTrips, getRemorques, getTrajet, getTrips, getTrucks, updateTrajet, updateTrajetStatus } from "../../services/fleetService";
import { getUsers } from "../../services/userService";
import { ErrorMessage, NotFoundPage } from "../StatusPages";

const box = "rounded-lg border border-slate-200 bg-white p-5";
const emptyTrip = { chauffeurId: "", camionId: "", remorqueId: "", departureSite: "", arrivalSite: "", merchandise: "", plannedStartDate: "", plannedEndDate: "" };
const fmt = (value) => value ? new Date(value).toLocaleString() : "—";

function useResources(session, onLogout) {
  const [data, setData] = useState({ users: [], camions: [], remorques: [] });
  const [loading, setLoading] = useState(true); const [error, setError] = useState(null);
  useEffect(() => {
    const controller = new AbortController(); let active = true;
    Promise.all([getUsers(session.accessToken, { signal: controller.signal }), getTrucks(session.accessToken, { signal: controller.signal }), getRemorques(session.accessToken, { signal: controller.signal })]).then(([u, c, r]) => {
      if (active) setData({ users: u.users || [], camions: c.camions || [], remorques: r.remorques || [] });
    }).catch((err) => { if (active && err.name !== "AbortError") { setError(err); if (err.status === 401) onLogout(); } }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [session.accessToken, onLogout]);
  return { ...data, loading, error };
}

function ResourceSelect({ name, label, values, getId, getLabel, value, onChange }) {
  return <label className="block text-sm">{label}<select required value={value} onChange={(e) => onChange(name, e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2"><option value="">Choisir…</option>{values.map((item) => <option key={getId(item)} value={getId(item)}>{getLabel(item)}</option>)}</select></label>;
}

function TripForm({ session, onLogout, initial = emptyTrip, submitLabel, onSubmit }) {
  const resources = useResources(session, onLogout);
  const [form, setForm] = useState({ chauffeurId: initial.chauffeurId?._id || initial.chauffeurId || "", camionId: initial.camionId?._id || initial.camionId || "", remorqueId: initial.remorqueId?._id || initial.remorqueId || "", departureSite: initial.departureSite || "", arrivalSite: initial.arrivalSite || "", merchandise: initial.merchandise || "", plannedStartDate: initial.plannedStartDate ? new Date(initial.plannedStartDate).toISOString().slice(0, 16) : "", plannedEndDate: initial.plannedEndDate ? new Date(initial.plannedEndDate).toISOString().slice(0, 16) : "" });
  const [error, setError] = useState(null); const [saving, setSaving] = useState(false);
  const change = (name, value) => setForm((current) => ({ ...current, [name]: value }));
  const submit = async (event) => { event.preventDefault(); setError(null); if (new Date(form.plannedStartDate) >= new Date(form.plannedEndDate)) { setError({ message: "La date de début doit précéder la date de fin." }); return; } setSaving(true); try { await onSubmit({ ...form, plannedStartDate: new Date(form.plannedStartDate).toISOString(), plannedEndDate: new Date(form.plannedEndDate).toISOString() }); } catch (err) { setError(err); } finally { setSaving(false); } };
  const chauffeurs = resources.users.filter((u) => u.role === "CHAUFFEUR" && u.isActive);
  const camions = resources.camions.filter((c) => !c.isArchived && c.status !== "maintenance");
  const remorques = resources.remorques.filter((r) => !r.isArchived && r.status !== "maintenance");
  return <form onSubmit={submit} className={`${box} max-w-3xl space-y-4`}><h2 className="text-lg font-semibold">{submitLabel}</h2>{resources.loading ? <p>Chargement des ressources…</p> : resources.error ? <ErrorMessage error={resources.error} /> : <><p className="text-sm text-amber-800">Ces choix ne garantissent pas la disponibilité sur la période. Le serveur valide les conflits lors de l’enregistrement.</p><ResourceSelect name="chauffeurId" label="Chauffeur actif" values={chauffeurs} getId={(x) => x._id || x.id} getLabel={(x) => `${x.firstName} ${x.lastName}`} value={form.chauffeurId} onChange={change} /><ResourceSelect name="camionId" label="Camion (non archivé, hors maintenance)" values={camions} getId={(x) => x._id} getLabel={(x) => `${x.registrationNumber} · ${x.status}`} value={form.camionId} onChange={change} /><ResourceSelect name="remorqueId" label="Remorque (non archivée, hors maintenance)" values={remorques} getId={(x) => x._id} getLabel={(x) => `${x.registrationNumber} · ${x.status}`} value={form.remorqueId} onChange={change} /></>}{[["departureSite", "Départ"], ["arrivalSite", "Arrivée"], ["merchandise", "Marchandise"]].map(([name, label]) => <label key={name} className="block text-sm">{label}<input required value={form[name]} onChange={(e) => change(name, e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2" /></label>)}{[["plannedStartDate", "Début planifié"], ["plannedEndDate", "Fin planifiée"]].map(([name, label]) => <label key={name} className="block text-sm">{label}<input required type="datetime-local" value={form[name]} onChange={(e) => change(name, e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2" /></label>)}<ErrorMessage error={error} /><button disabled={saving || resources.loading || Boolean(resources.error)} className="rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-50">{saving ? "Enregistrement…" : submitLabel}</button></form>;
}

export function AdminTrajetsListPage() {
  const { session, onLogout } = useOutletContext(); const [items, setItems] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(null);
  useEffect(() => { const controller = new AbortController(); let active = true; getTrips(session.accessToken, { signal: controller.signal }).then((x) => { if (active) setItems(x.trajets || []); }).catch((e) => { if (active && e.name !== "AbortError") { setError(e); if (e.status === 401) onLogout(); } }).finally(() => { if (active) setLoading(false); }); return () => { active = false; controller.abort(); }; }, [session.accessToken, onLogout]);
  return <div className="space-y-5"><div className="flex flex-wrap items-center justify-between"><h1 className="text-2xl font-semibold">Trajets</h1><Link className="rounded-md bg-blue-600 px-4 py-2 text-white" to="/admin/trajets/nouveau">Nouveau trajet</Link></div>{loading ? <p className={box}>Chargement…</p> : error ? <div className={box}><ErrorMessage error={error} /></div> : items.length === 0 ? <p className={box}>Aucun trajet.</p> : <div className="space-y-3">{items.map((t) => <Link key={t._id} to={`/admin/trajets/${t._id}`} className={`${box} block hover:border-blue-400`}><div className="flex flex-wrap justify-between gap-2"><h2 className="font-medium">{t.departureSite} → {t.arrivalSite}</h2><span>{t.status}</span></div><p className="mt-2 text-sm text-slate-600">{fmt(t.plannedStartDate)} — {fmt(t.plannedEndDate)}</p><p className="mt-1 text-sm text-slate-500">{t.chauffeurId?.firstName} {t.chauffeurId?.lastName} · {t.camionId?.registrationNumber} · {t.remorqueId?.registrationNumber}</p></Link>)}</div>}</div>;
}

export function CreateTrajetPage() {
  const { session, onLogout } = useOutletContext(); const navigate = useNavigate();
  return <div className="space-y-4"><Link to="/admin/trajets" className="text-sm text-blue-700 underline">← Retour aux trajets</Link><TripForm key="new" session={session} onLogout={onLogout} submitLabel="Créer le trajet et ses affectations" onSubmit={async (payload) => { try { const result = await createTrajet(payload, session.accessToken); navigate(`/admin/trajets/${result.trajet._id}`, { replace: true }); } catch (err) { if (err.status === 401) onLogout(); throw err; } }} /></div>;
}

function TripDetails({ trip }) {
  const people = useMemo(() => [["Chauffeur", trip.chauffeurId?.firstName ? `${trip.chauffeurId.firstName} ${trip.chauffeurId.lastName}` : trip.chauffeurId], ["Camion", trip.camionId?.registrationNumber || trip.camionId], ["Remorque", trip.remorqueId?.registrationNumber || trip.remorqueId]], [trip]);
  return <section className={box}><h1 className="text-2xl font-semibold">{trip.departureSite} → {trip.arrivalSite}</h1><dl className="mt-4 grid gap-4 sm:grid-cols-2">{[["Départ", trip.departureSite], ["Arrivée", trip.arrivalSite], ["Marchandise", trip.merchandise], ["Début planifié", fmt(trip.plannedStartDate)], ["Fin planifiée", fmt(trip.plannedEndDate)], ["Statut", trip.status], ...people].map(([k, v]) => <div key={k}><dt className="text-sm text-slate-500">{k}</dt><dd className="break-words">{v || "—"}</dd></div>)}</dl></section>;
}

export function AdminTrajetDetailPage() {
  const { id } = useParams(); const { session, onLogout } = useOutletContext(); const [loaded, setLoaded] = useState({ id: null, trip: null, error: null }); const [message, setMessage] = useState("");
  useEffect(() => { const controller = new AbortController(); let active = true; getTrajet(id, session.accessToken, { signal: controller.signal }).then((r) => { if (active) setLoaded({ id, trip: r.trajet, error: null }); }).catch((e) => { if (active && e.name !== "AbortError") { setLoaded({ id, trip: null, error: e }); if (e.status === 401) onLogout(); } }); return () => { active = false; controller.abort(); }; }, [id, session.accessToken, onLogout]);
  const trip = loaded.id === id ? loaded.trip : null; const error = loaded.id === id ? loaded.error : null;
  if (loaded.id !== id) return <p className={box}>Chargement…</p>; if (error?.status === 404) return <NotFoundPage title="Introuvable" message="Ce trajet n’existe pas." />; if (error) return <ErrorMessage error={error} />; if (!trip) return null;
  return <div className="space-y-5"><Link to="/admin/trajets" className="text-sm text-blue-700 underline">← Retour aux trajets</Link><TripDetails trip={trip} />{message && <p role="status" className="text-green-700">{message}</p>}<TripForm key={`${id}-${trip.updatedAt || trip.status}`} initial={trip} session={session} onLogout={onLogout} submitLabel="Mettre à jour les affectations" onSubmit={async (payload) => { try { const result = await updateTrajet(id, payload, session.accessToken); setLoaded({ id, trip: result.trajet, error: null }); setMessage("Mise à jour confirmée par le serveur."); } catch (e) { if (e.status === 401) onLogout(); throw e; } }} /></div>;
}

export function MyTripsPage() {
  const { session, onLogout } = useOutletContext(); const [items, setItems] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(null);
  useEffect(() => { const controller = new AbortController(); let active = true; getMyTrips(session.accessToken, { signal: controller.signal }).then((x) => { if (active) setItems(x.trajets || []); }).catch((e) => { if (active && e.name !== "AbortError") { setError(e); if (e.status === 401) onLogout(); } }).finally(() => { if (active) setLoading(false); }); return () => { active = false; controller.abort(); }; }, [session.accessToken, onLogout]);
  return <div className="space-y-4"><h1 className="text-2xl font-semibold">Mes trajets</h1>{loading ? <p className={box}>Chargement…</p> : error ? <ErrorMessage error={error} /> : items.length === 0 ? <p className={box}>Aucun trajet affecté à votre compte.</p> : items.map((t) => <Link key={t._id} to={`/chauffeur/trajets/${t._id}`} className={`${box} block hover:border-blue-400`}><div className="flex justify-between gap-2"><h2 className="font-medium">{t.departureSite} → {t.arrivalSite}</h2><span>{t.status}</span></div><p className="mt-2 text-sm text-slate-600">{fmt(t.plannedStartDate)} — {fmt(t.plannedEndDate)}</p></Link>)}</div>;
}

export function DriverTrajetDetailPage() {
  const { id } = useParams(); const { session, onLogout } = useOutletContext(); const [loaded, setLoaded] = useState({ id: null, trip: null, error: null }); const [actionError, setActionError] = useState(null); const [saving, setSaving] = useState(false);
  useEffect(() => { const controller = new AbortController(); let active = true; getTrajet(id, session.accessToken, { signal: controller.signal }).then((r) => { if (active) setLoaded({ id, trip: r.trajet, error: null }); }).catch((e) => { if (active && e.name !== "AbortError") { setLoaded({ id, trip: null, error: e }); if (e.status === 401) onLogout(); } }); return () => { active = false; controller.abort(); }; }, [id, session.accessToken, onLogout]);
  const trip = loaded.id === id ? loaded.trip : null; const error = loaded.id === id ? loaded.error : null;
  if (loaded.id !== id) return <p className={box}>Chargement…</p>; if (error?.status === 404) return <NotFoundPage title="Introuvable" message="Ce trajet n’existe pas." />; if (error) return <ErrorMessage error={error} />; if (!trip) return null;
  const next = { "à faire": "en cours", "en cours": "terminé" }[trip.status];
  const advance = async () => { setSaving(true); setActionError(null); try { const result = await updateTrajetStatus(id, next, session.accessToken); setLoaded({ id, trip: result.trajet, error: null }); } catch (e) { setActionError(e); if (e.status === 401) onLogout(); } finally { setSaving(false); } };
  return <div className="space-y-5"><Link to="/chauffeur/trajets" className="text-sm text-blue-700 underline">← Mes trajets</Link><TripDetails trip={trip} /><ErrorMessage error={actionError} />{next && <button disabled={saving} onClick={advance} className="rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-50">{saving ? "Mise à jour…" : `Passer à « ${next} »`}</button>}</div>;
}
