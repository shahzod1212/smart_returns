import { useEffect, useState } from 'react';
import { getReturnWindow, updateReturnWindow } from '../api/endpoints.js';
import { getErrorMessage } from '../api/client.js';
import { ErrorBox, LoadingSpinner } from '../components/Feedback.jsx';
import { useToast } from '../components/Toast.jsx';
import useLoad from '../utils/useLoad.js';

export default function SupportRulesPage() {
  const toast = useToast();
  const { data, loading, error, reload } = useLoad(getReturnWindow, []);
  const [days, setDays] = useState('');
  const [busy, setBusy] = useState(false);
  const [validation, setValidation] = useState('');

  useEffect(() => {
    if (data) setDays(String(data.returnWindowDays));
  }, [data]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const handleSave = async (event) => {
    event.preventDefault();
    setValidation('');
    const value = Number(days);
    if (!Number.isInteger(value) || value < 1 || value > 365) {
      setValidation('Enter a whole number of days between 1 and 365.');
      return;
    }
    setBusy(true);
    try {
      const saved = await updateReturnWindow(value);
      toast.success(`Return window saved: ${saved.returnWindowDays} days.`);
      await reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div>
        <h1>Return rules</h1>
        <p className="mt-1 text-sm text-slate2">The portal applies the existing policy. Only the window length is configurable.</p>
      </div>
      <form onSubmit={handleSave} className="card space-y-4 p-5" noValidate>
        <div>
          <label htmlFor="window" className="mb-1 block text-sm font-medium">
            Return window (days after delivery)
          </label>
          <input id="window" type="number" min="1" max="365" className="input" value={days} onChange={(e) => setDays(e.target.value)} />
          <p className="mt-1 text-xs text-slate2">The new value applies to new return requests.</p>
        </div>
        {validation && (
          <p className="rounded-md border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-900" role="alert">
            {validation}
          </p>
        )}
        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? 'Saving...' : 'Save return window'}
        </button>
      </form>
    </div>
  );
}
