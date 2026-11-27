import { Link, useLocation } from "react-router-dom";

export function AccessDeniedPage() {
  return <main className="mx-auto max-w-xl p-8"><h1 className="text-2xl font-semibold">Accès refusé</h1><p className="mt-2">Votre rôle ne permet pas d’ouvrir cette page.</p><Link className="mt-4 inline-block text-blue-700 underline" to="/">Retour à l’accueil</Link></main>;
}

export function NotFoundPage({ title = "Page introuvable", message = "Cette adresse ne correspond à aucune page." }) {
  const location = useLocation();
  return <main className="mx-auto max-w-xl p-8"><h1 className="text-2xl font-semibold">{title}</h1><p className="mt-2">{message}</p><Link className="mt-4 inline-block text-blue-700 underline" to="/">Retour à l’accueil</Link><span className="sr-only">{location.pathname}</span></main>;
}

export function ErrorMessage({ error }) {
  if (!error) return null;
  const label = error.status === 403 ? "Accès refusé." : error.status === 404 ? "Introuvable." : error.message || "Une erreur est survenue.";
  return <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">{label}</p>;
}
