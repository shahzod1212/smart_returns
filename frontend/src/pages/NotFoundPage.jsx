import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="card mx-auto mt-10 max-w-lg px-6 py-12 text-center">
      <h1>Page not found</h1>
      <p className="mt-2 text-sm text-slate2">The page you are looking for does not exist.</p>
      <Link to="/" className="btn-primary mt-6">
        Go to the start page
      </Link>
    </div>
  );
}
