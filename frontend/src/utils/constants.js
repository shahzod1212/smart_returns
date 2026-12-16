export const REASONS = [
  { value: 'TOO_SMALL', label: 'Too small', hint: 'The item is smaller than expected' },
  { value: 'TOO_LARGE', label: 'Too large', hint: 'The item is bigger than expected' },
  { value: 'FIT', label: 'Fit', hint: 'The size is right but the cut does not fit' },
  { value: 'DEFECT', label: 'Defect', hint: 'The item is damaged or faulty' },
  { value: 'NOT_AS_DESCRIBED', label: 'Not as described', hint: 'The item differs from the product page' },
];

export const REASON_LABEL = Object.fromEntries(REASONS.map((r) => [r.value, r.label]));

export const STATUS_LABEL = {
  REQUESTED: 'Requested',
  LABEL_ISSUED: 'Label issued',
  IN_TRANSIT: 'In transit',
  AWAITING_INSPECTION: 'Awaiting inspection',
  REFUND_PENDING: 'Refund pending',
  REFUNDED: 'Refunded',
  REJECTED: 'Rejected',
  CLOSED: 'Closed',
};

export const STATUS_STYLE = {
  REQUESTED: 'bg-slate-100 text-slate-700 border-slate-300',
  LABEL_ISSUED: 'bg-sky-50 text-sky-800 border-sky-200',
  IN_TRANSIT: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  AWAITING_INSPECTION: 'bg-amber-50 text-amber-800 border-amber-200',
  REFUND_PENDING: 'bg-violet-50 text-violet-800 border-violet-200',
  REFUNDED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-800 border-rose-200',
  CLOSED: 'bg-slate-100 text-slate-600 border-slate-300',
};

export const STATUS_OPTIONS = Object.keys(STATUS_LABEL);

export const GRADES = [
  {
    value: 'RESELLABLE',
    label: 'Resellable',
    hint: 'Unworn, tags intact. Goes back on sale; Support releases the refund.',
    style: 'border-emerald-300 hover:bg-emerald-50 text-emerald-900',
  },
  {
    value: 'REFURBISH',
    label: 'Refurbish',
    hint: 'Needs cleaning or repair. Held outside sale; Support releases the refund.',
    style: 'border-amber-300 hover:bg-amber-50 text-amber-900',
  },
  {
    value: 'DAMAGED',
    label: 'Damaged',
    hint: 'Damaged or wrong item. Sent to the Support queue.',
    style: 'border-rose-300 hover:bg-rose-50 text-rose-900',
  },
];

export const GRADE_LABEL = Object.fromEntries(GRADES.map((g) => [g.value, g.label]));

export const HANDLING_LABEL = {
  SELF_SERVICE: 'Self-service',
  SUPPORT_ASSISTED: 'Support-assisted',
};

export const ROLE_LABEL = {
  CUSTOMER: 'Customer',
  WAREHOUSE: 'Warehouse',
  SUPPORT: 'Support',
  MERCHANDISING: 'Merchandising',
};

export const ROLE_HOME = {
  CUSTOMER: '/orders',
  WAREHOUSE: '/warehouse/queue',
  SUPPORT: '/support/queue',
  MERCHANDISING: '/merchandising/report',
};

export const ROLE_LINKS = {
  CUSTOMER: [
    { to: '/orders', label: 'My orders' },
    { to: '/returns', label: 'My returns' },
  ],
  WAREHOUSE: [
    { to: '/warehouse/queue', label: 'Inspection queue' },
    { to: '/warehouse/history', label: 'Grading history' },
  ],
  SUPPORT: [
    { to: '/support/queue', label: 'Support queue' },
    { to: '/support/rules', label: 'Return rules' },
  ],
  MERCHANDISING: [{ to: '/merchandising/report', label: 'Weekly report' }],
};

export const DEMO_ACCOUNTS = [
  { role: 'Customer', email: 'customer1@demo.test' },
  { role: 'Customer (second)', email: 'customer2@demo.test' },
  { role: 'Warehouse', email: 'warehouse@demo.test' },
  { role: 'Support', email: 'support@demo.test' },
  { role: 'Merchandising', email: 'merch@demo.test' },
];
