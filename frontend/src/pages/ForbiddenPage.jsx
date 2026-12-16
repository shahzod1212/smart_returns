import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { ROLE_HOME } from '../utils/constants.js';

export default function ForbiddenPage() {
  const { user } = useAuth();
  return (
    <div className="card mx-auto mt-10 max-w-lg px-6 py-12 text-center">
      <h1>Access denied</h1>
      <p className="mt-2 text-sm text-slate2">Your account does not have access to this page.</p>
      <Link to={user ? ROLE_HOME[user.role] : '/login'} className="btn-primary mt-6">
        Go back to my page
      </Link>
    </div>
  );
}
