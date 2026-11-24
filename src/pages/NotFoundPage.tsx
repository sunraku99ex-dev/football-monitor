import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <div className="py-24 px-4 text-center space-y-4">
      <p className="text-6xl">🟥</p>
      <h1 className="text-3xl font-extrabold font-heading text-white">Page not found</h1>
      <Link to="/" className="text-emerald-400 underline">Back to home</Link>
    </div>
  );
}
