import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getWarehouseQueue, receiveParcel } from '../api/endpoints.js';
import { getErrorMessage } from '../api/client.js';
import DataTable from '../components/DataTable.jsx';
import { ErrorBox, LoadingSpinner } from '../components/Feedback.jsx';
import { useToast } from '../components/Toast.jsx';
import useLoad from '../utils/useLoad.js';
import { REASON_LABEL } from '../utils/constants.js';
import { formatDateTime } from '../utils/format.js';

export default function WarehouseQueuePage() {
  const toast = useToast();
  const { data, loading, error, reload } = useLoad(getWarehouseQueue, []);
  const [tab, setTab] = useState('awaiting');
  const [busyId, setBusyId] = useState(null);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const handleReceive = async (id) => {
    setBusyId(id);
    try {
      const result = await receiveParcel(id);
      toast.success(result.message);
      await reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const baseColumns = [
    { key: 'returnNumber', header: 'Return', sortable: true, render: (row) => <span className="font-medium">{row.returnNumber}</span> },
    { key: 'productName', header: 'Product', render: (row) => row.productName },
    { key: 'brand', header: 'Brand', sortable: true },
    { key: 'size', header: 'Size' },
    { key: 'reason', header: 'Reason', render: (row) => REASON_LABEL[row.reason] || row.reason },
  ];

  const transitColumns = [
    ...baseColumns,
    { key: 'requestDate', header: 'Requested', sortable: true, render: (row) => formatDateTime(row.requestDate) },
    {
      key: 'action',
      header: '',
      render: (row) => (
        <button type="button" className="btn-primary" disabled={busyId === row.returnId} onClick={() => handleReceive(row.returnId)}>
          {busyId === row.returnId ? 'Saving...' : 'Mark parcel received'}
        </button>
      ),
    },
  ];

  const awaitingColumns = [
    ...baseColumns,
    { key: 'receivedAt', header: 'Received', sortable: true, render: (row) => formatDateTime(row.receivedAt) },
    {
      key: 'action',
      header: '',
      render: (row) => (
        <Link to={`/warehouse/returns/${row.returnId}`} className="btn-primary">
          Inspect
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1>Inspection queue</h1>
        <p className="mt-1 text-sm text-slate2">Receive incoming parcels, then grade each item once.</p>
      </div>

      <div className="flex w-full gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm sm:w-fit" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'awaiting'}
          className={`${tab === 'awaiting' ? 'btn-primary' : 'btn-secondary'} min-w-0 flex-1 px-2 text-center text-xs sm:flex-none sm:px-4 sm:text-sm`}
          onClick={() => setTab('awaiting')}
        >
          Awaiting inspection ({data.awaitingInspection.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'transit'}
          className={`${tab === 'transit' ? 'btn-primary' : 'btn-secondary'} min-w-0 flex-1 px-2 text-center text-xs sm:flex-none sm:px-4 sm:text-sm`}
          onClick={() => setTab('transit')}
        >
          In transit ({data.inTransit.length})
        </button>
      </div>

      {tab === 'awaiting' ? (
        <DataTable columns={awaitingColumns} rows={data.awaitingInspection} rowKey={(row) => row.returnId} emptyText="No parcels are waiting for inspection." />
      ) : (
        <DataTable columns={transitColumns} rows={data.inTransit} rowKey={(row) => row.returnId} emptyText="No parcels are in transit." />
      )}
    </div>
  );
}
