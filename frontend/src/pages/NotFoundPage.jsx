import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center gap-3 py-20 text-center">
      <h1 className="text-3xl font-semibold">404</h1>
      <p className="text-ink/60">This page doesn't exist.</p>
      <Link to="/" className="text-brand-500 hover:underline">
        Back to feed
      </Link>
    </div>
  );
}
