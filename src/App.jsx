import { useState } from "react";
import { login, register } from "./services/authService";
import { createChauffeur, getChauffeursCount, getUsers, updateChauffeurStatus } from "./services/userService";
import { createTruck, deleteTruck, getMaintenances, getMyTrips, getTrips, getTruckCount, getTrucks, updateTruck } from "./services/fleetService";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AdminLayout from "./components/layout/AdminLayout";
import DriverLayout from "./components/layout/DriverLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import UsersManagement from "./pages/admin/UsersManagement";
import TrucksManagement from "./pages/admin/TrucksManagement";
import DriverDashboard from "./pages/driver/DriverDashboard";
import "./App.css";

function App() {
  const [session, setSession] = useState(null);
  const [page, setPage] = useState("login");
  const [activeView, setActiveView] = useState("dashboard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedTruckId, setSelectedTruckId] = useState("");
  const [myTrips, setMyTrips] = useState([]);
  const [stats, setStats] = useState(null);
  const [usersLoading, setUsersLoading] = useState(false);
  const [trucksLoading, setTrucksLoading] = useState(false);
  const [tripsLoading, setTripsLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [trucksError, setTrucksError] = useState("");
  const [tripsError, setTripsError] = useState("");
  const [statsError, setStatsError] = useState("");

  const clearSession = () => {
    setSession(null); setUsers([]); setTrucks([]); setMyTrips([]); setStats(null); setSelectedUserId(""); setSelectedTruckId(""); setActiveView("dashboard");
  };

  const loadUsers = async (token = session?.accessToken) => {
    setUsersLoading(true); setUsersError("");
    try { const result = await getUsers(token); setUsers(result.users || []); }
    catch (requestError) { if (requestError.status === 401) clearSession(); setUsersError(requestError.status === 403 ? "Accès refusé." : requestError.message); }
    finally { setUsersLoading(false); }
  };

  const loadTrucks = async (token = session?.accessToken) => {
    setTrucksLoading(true); setTrucksError("");
    try { const result = await getTrucks(token); setTrucks(result.camions || []); }
    catch (requestError) { if (requestError.status === 401) clearSession(); setTrucksError(requestError.status === 403 ? "Accès refusé." : requestError.message); }
    finally { setTrucksLoading(false); }
  };

  const loadStats = async (token) => {
    setStatsError("");
    try {
      const [truckResult, tripResult, maintenanceResult, driverResult] = await Promise.all([
        getTruckCount(token), getTrips(token), getMaintenances(token), getChauffeursCount(token),
      ]);
      setStats({
        trucks: truckResult.count,
        trips: (tripResult.trajets || []).filter((trip) => trip.status === "en cours").length,
        maintenance: (maintenanceResult.maintenances || []).filter((item) => item.status === "pending" || item.status === "in_progress").length,
        drivers: driverResult.count,
      });
    } catch (requestError) {
      if (requestError.status === 401) clearSession();
      setStatsError(requestError.status === 403 ? "Accès refusé." : requestError.message);
    }
  };

  const refreshTruckCount = async (token = session?.accessToken) => {
    try {
      const result = await getTruckCount(token);
      setStats((currentStats) => currentStats ? { ...currentStats, trucks: result.count } : currentStats);
      setStatsError("");
    } catch (requestError) {
      if (requestError.status === 401) clearSession();
      setStatsError(requestError.status === 403 ? "Accès refusé." : requestError.message);
    }
  };

  const refreshDriverCount = async (token = session?.accessToken) => {
    try {
      const result = await getChauffeursCount(token);
      setStats((currentStats) => currentStats ? { ...currentStats, drivers: result.count } : currentStats);
      setStatsError("");
    } catch (requestError) {
      if (requestError.status === 401) clearSession();
      setStatsError(requestError.status === 403 ? "Accès refusé." : requestError.message);
    }
  };

  const acceptSession = async (data) => {
    if (!data?.user || !data.accessToken || !["ADMIN", "CHAUFFEUR"].includes(data.user.role)) {
      throw new Error("The API did not return a valid user session.");
    }
    const nextSession = { user: data.user, accessToken: data.accessToken, refreshToken: data.refreshToken };
    setSession(nextSession); setActiveView("dashboard"); setError("");
    if (data.user.role === "ADMIN") await loadStats(data.accessToken);
  };

  const handleLogin = async (credentials) => {
    setLoading(true); setError("");
    try { await acceptSession(await login(credentials)); }
    catch (requestError) { setError(requestError.message || "Login failed"); }
    finally { setLoading(false); }
  };

  const handleRegister = async (userData) => {
    setLoading(true); setError("");
    try { await acceptSession(await register(userData)); }
    catch (requestError) { setError(requestError.message || "Registration failed"); }
    finally { setLoading(false); }
  };

  const navigate = async (view) => {
    setActiveView(view);
    if (!session) return;
    if (session.user.role === "ADMIN" && view === "users") await loadUsers();
    if (session.user.role === "ADMIN" && view === "trucks") await loadTrucks();
    if (session.user.role === "CHAUFFEUR" && view === "trips") {
      setTripsLoading(true); setTripsError("");
      try { const result = await getMyTrips(session.accessToken); setMyTrips(result.trajets || []); }
      catch (requestError) { if (requestError.status === 401) clearSession(); setTripsError(requestError.status === 403 ? "Accès refusé." : requestError.message); }
      finally { setTripsLoading(false); }
    }
  };

  const logout = () => clearSession();
  const saveUser = async (data) => {
    try {
      const result = await createChauffeur(data, session.accessToken);
      setSelectedUserId(result.user.id);
      await loadUsers();
      await refreshDriverCount(session.accessToken);
    } catch (requestError) {
      if (requestError.status === 401) clearSession();
      throw requestError;
    }
  };
  const changeUserStatus = async (user) => {
    try {
      const result = await updateChauffeurStatus(user._id, !user.isActive, session.accessToken);
      setUsers(users.map((item) => item._id === user._id ? result.user : item));
      await refreshDriverCount(session.accessToken);
    } catch (requestError) {
      if (requestError.status === 401) clearSession();
      setUsersError(requestError.status === 403 ? "Accès refusé." : requestError.message);
    }
  };
  const saveTruck = async (data, id) => {
    try {
      const result = id
        ? await updateTruck(id, data, session.accessToken)
        : await createTruck(data, session.accessToken);
      setSelectedTruckId(result.camion._id);
      await loadTrucks();
      await refreshTruckCount(session.accessToken);
    } catch (requestError) {
      if (requestError.status === 401) clearSession();
      throw requestError;
    }
  };
  const removeTruck = async (truck) => {
    if (!window.confirm(`Permanently delete truck ${truck.registrationNumber}?`)) return;
    try {
      await deleteTruck(truck._id, session.accessToken);
      if (selectedTruckId === truck._id) setSelectedTruckId("");
      await loadTrucks();
      await refreshTruckCount(session.accessToken);
    } catch (requestError) {
      if (requestError.status === 401) clearSession();
      setTrucksError(requestError.status === 403 ? "Accès refusé." : requestError.message);
    }
  };

  if (!session) return page === "register" ? <RegisterPage onRegister={handleRegister} loading={loading} error={error} onShowLogin={() => { setError(""); setPage("login"); }} /> : <LoginPage onLogin={handleLogin} loading={loading} error={error} onShowRegister={() => { setError(""); setPage("register"); }} />;

  if (session.user.role === "ADMIN") {
    const selectedUser = users.find((user) => (user._id || user.id) === selectedUserId);
    const selectedTruck = trucks.find((truck) => truck._id === selectedTruckId);

    return <AdminLayout user={session.user} activeView={activeView} onNavigate={navigate} onLogout={logout}>
      {activeView === "dashboard" && <AdminDashboard onNavigate={navigate} stats={stats} error={statsError} />}
      {activeView === "users" && <UsersManagement users={users} selectedUser={selectedUser} loading={usersLoading} error={usersError} onRefresh={loadUsers} onSelectUser={setSelectedUserId} onCreate={saveUser} onStatusChange={changeUserStatus} />}
      {activeView === "trucks" && <TrucksManagement trucks={trucks} selectedTruck={selectedTruck} loading={trucksLoading} error={trucksError} onRefresh={loadTrucks} onSelectTruck={setSelectedTruckId} onSave={saveTruck} onDelete={removeTruck} />}
    </AdminLayout>;
  }

  if (session.user.role === "CHAUFFEUR") return <DriverLayout user={session.user} activeView={activeView} onNavigate={navigate} onLogout={logout}>
    {activeView === "dashboard" && <DriverDashboard user={session.user} onNavigate={navigate} />}
    {activeView === "trips" && <section className="rounded-lg border border-slate-200 bg-white p-6"><h1 className="text-xl font-semibold text-slate-800">My trips</h1>{tripsLoading ? <p className="mt-4 text-sm text-slate-500">Loading trips…</p> : tripsError ? <p role="alert" className="mt-4 text-sm text-red-700">{tripsError}</p> : myTrips.length === 0 ? <p className="mt-4 text-sm text-slate-500">No trips assigned to your account.</p> : <div className="mt-4 space-y-3">{myTrips.map((trip) => <article key={trip._id} className="rounded-md border border-slate-200 p-4"><div className="flex flex-wrap justify-between gap-2"><h2 className="font-medium text-slate-800">{trip.departureSite} → {trip.arrivalSite}</h2><span className="text-sm text-blue-700">{trip.status}</span></div><p className="mt-2 text-sm text-slate-600">{trip.merchandise}</p><p className="mt-1 text-xs text-slate-500">{new Date(trip.plannedStartDate).toLocaleDateString()} – {new Date(trip.plannedEndDate).toLocaleDateString()}</p></article>)}</div>}</section>}
  </DriverLayout>;

  clearSession();
  return null;
}
export default App;
