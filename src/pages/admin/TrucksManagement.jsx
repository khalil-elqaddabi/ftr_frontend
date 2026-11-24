import { useState } from "react";

const emptyTruck = {
  registrationNumber: "",
  brand: "",
  model: "",
  status: "available",
  currentMileage: 0,
};

function TrucksManagement({
  trucks,
  selectedTruck,
  loading,
  error,
  onRefresh,
  onSelectTruck,
  onSave,
  onDelete,
}) {
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState(emptyTruck);
  const [editingId, setEditingId] = useState("");
  const [actionError, setActionError] = useState("");
  const [saving, setSaving] = useState(false);
  const visibleTrucks = trucks.filter(
    (truck) =>
      !truck.isArchived && (filter === "all" || truck.status === filter),
  );

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setActionError("");
    try {
      await onSave(form, editingId);
      setForm(emptyTruck);
      setEditingId("");
    } catch (saveError) {
      setActionError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (truck) => {
    setForm({
      registrationNumber: truck.registrationNumber,
      brand: truck.brand,
      model: truck.model,
      status: truck.status,
      currentMileage: truck.currentMileage,
    });
    setEditingId(truck._id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">Trucks</h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage registered fleet vehicles.
          </p>
        </div>
        <button
          onClick={onRefresh}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm hover:bg-white focus:outline-2 focus:outline-blue-600"
        >
          Refresh list
        </button>
      </div>
      <form
        onSubmit={submit}
        className="grid min-w-0 gap-3 rounded-lg border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-5"
      >
        <h2 className="font-semibold text-slate-800 sm:col-span-2 lg:col-span-5">
          {editingId ? "Edit truck" : "Add a truck"}
        </h2>
        {[
          ["registrationNumber", "Registration number"],
          ["brand", "Brand"],
          ["model", "Model"],
        ].map(([name, label]) => (
          <label key={name} className="min-w-0 text-sm text-slate-700">
            {label}
            <input
              required
              value={form[name]}
              onChange={(event) =>
                setForm({ ...form, [name]: event.target.value })
              }
              className="mt-1 w-full min-w-0 rounded-md border border-slate-300 px-3 py-2 focus:outline-2 focus:outline-blue-600"
            />
          </label>
        ))}
        <label className="text-sm text-slate-700">
          Status
          <select
            value={form.status}
            onChange={(event) =>
              setForm({ ...form, status: event.target.value })
            }
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-2 focus:outline-blue-600"
          >
            <option value="available">Available</option>
            <option value="maintenance">Maintenance</option>
            <option value="active">Active</option>
          </select>
        </label>
        <label className="text-sm text-slate-700">
          Current mileage
          <input
            required
            min="0"
            type="number"
            value={form.currentMileage}
            onChange={(event) =>
              setForm({ ...form, currentMileage: Number(event.target.value) })
            }
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-2 focus:outline-blue-600"
          />
        </label>
        <div className="flex flex-wrap items-end gap-2">
          <button
            disabled={saving}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-2 focus:outline-blue-600 disabled:opacity-50"
          >
            {saving ? "Saving…" : editingId ? "Save changes" : "Create truck"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setForm(emptyTruck);
                setEditingId("");
              }}
              className="rounded-md border px-3 py-2 text-sm focus:outline-2 focus:outline-blue-600"
            >
              Cancel
            </button>
          )}
        </div>
        {actionError && (
          <p
            role="alert"
            className="text-sm text-red-700 sm:col-span-2 lg:col-span-5"
          >
            {actionError}
          </p>
        )}
      </form>
      <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(250px,1fr)]">
        <section className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
            <h2 className="font-semibold text-slate-800">Fleet list</h2>
            <label className="text-sm">
              Filter status
              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="ml-2 rounded border border-slate-300 px-2 py-1 focus:outline-2 focus:outline-blue-600"
              >
                <option value="all">All</option>
                <option value="available">Available</option>
                <option value="active">Active</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </label>
          </div>
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading trucks…</p>
          ) : error ? (
            <p role="alert" className="p-6 text-sm text-red-700">
              {error}
            </p>
          ) : visibleTrucks.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No trucks found.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {visibleTrucks.map((truck) => {
                const selected = selectedTruck?._id === truck._id;
                return (
                  <li
                    key={truck._id}
                    className={`min-w-0 p-4 ${selected ? "bg-blue-50" : ""}`}
                  >
                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onSelectTruck(truck._id)}
                        className="min-w-0 flex-1 rounded text-left focus:outline-2 focus:outline-blue-600"
                      >
                        <span className="block break-words font-medium text-slate-800">
                          {truck.registrationNumber}
                        </span>
                        <span className="mt-1 block break-words text-sm text-slate-600">
                          {truck.brand} {truck.model}
                        </span>
                        <span className="mt-1 block text-xs text-slate-500">
                          {truck.status} · {truck.currentMileage} km
                        </span>
                      </button>
                      <div className="flex shrink-0 gap-3">
                        <button
                          type="button"
                          onClick={() => startEditing(truck)}
                          className="rounded px-2 py-1 text-sm font-medium text-blue-700 underline focus:outline-2 focus:outline-blue-600"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(truck)}
                          className="rounded px-2 py-1 text-sm font-medium text-red-700 underline focus:outline-2 focus:outline-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        <aside
          aria-live="polite"
          className="min-w-0 rounded-lg border border-slate-200 bg-white p-5"
        >
          <h2 className="font-semibold text-slate-800">Truck details</h2>
          {selectedTruck ? (
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-slate-500">Registration</dt>
                <dd className="break-words font-medium text-slate-800">
                  {selectedTruck.registrationNumber}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Brand</dt>
                <dd className="break-words font-medium text-slate-800">
                  {selectedTruck.brand}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Model</dt>
                <dd className="break-words font-medium text-slate-800">
                  {selectedTruck.model}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Status</dt>
                <dd className="font-medium text-slate-800">
                  {selectedTruck.status}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Current mileage</dt>
                <dd className="font-medium text-slate-800">
                  {selectedTruck.currentMileage} km
                </dd>
              </div>
            </dl>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              Select a truck to see the details.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}

export default TrucksManagement;
