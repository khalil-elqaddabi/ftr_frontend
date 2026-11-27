import { Link } from "react-router-dom";

function DriverDashboard({ user }) {
  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold text-slate-800">
          Welcome back, {user?.firstName || "Driver"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Here's your driving activity and trip information.
        </p>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-slate-800">My trips</h2>
            <p className="mt-1 text-sm text-slate-500">
              View the trips assigned to your account.
            </p>
          </div>
          <Link
            to="/chauffeur/trajets"
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 focus:outline-2 focus:outline-blue-600"
          >
            View my trips
          </Link>
        </div>
      </section>
    </div>
  );
}

export default DriverDashboard;
