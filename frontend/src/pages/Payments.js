import React, { useEffect, useState } from 'react';
import { paymentsApi, membersApi, subscriptionsApi } from '../services/api';
import { Modal, Table, Button, Badge, Input, Select, StatCard, Spinner } from '../components/common';

const STATUS_COLOR = { PAID: 'green', PENDING: 'yellow', FAILED: 'red', REFUNDED: 'gray' };

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [members, setMembers] = useState([]);
  const [subs, setSubs] = useState([]);
  const [revenue, setRevenue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ memberId:'', subscriptionId:'', amount:'', paymentMethod:'CASH', status:'PAID', transactionRef:'' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [p, m, s, r] = await Promise.all([paymentsApi.getAll(), membersApi.getAll(), subscriptionsApi.getAll(), paymentsApi.revenueSummary()]);
      setPayments(p.data); setMembers(m.data); setSubs(s.data); setRevenue(r.data);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true);
    try {
      const payload = {
        member: { id: parseInt(form.memberId) },
        subscription: form.subscriptionId ? { id: parseInt(form.subscriptionId) } : null,
        amount: form.amount, paymentMethod: form.paymentMethod,
        status: form.status, transactionRef: form.transactionRef,
      };
      await paymentsApi.create(payload); setModalOpen(false); load();
    } finally { setSaving(false); }
  };

  const cols = [
    { key: 'member', label: 'Member', render: v => <span className="text-white font-medium">{v?.name}</span> },
    { key: 'amount', label: 'Amount', render: v => <span className="text-green-400 font-semibold">₹{Number(v).toLocaleString()}</span> },
    { key: 'paymentMethod', label: 'Method', render: v => <Badge color="blue">{v}</Badge> },
    { key: 'status', label: 'Status', render: v => <Badge color={STATUS_COLOR[v]}>{v}</Badge> },
    { key: 'transactionRef', label: 'Ref', render: v => <span className="text-gray-400 text-xs font-mono">{v || '—'}</span> },
    { key: 'paymentDate', label: 'Date', render: v => v ? new Date(v).toLocaleDateString() : '—' },
  ];

  const f = k => ({ value: form[k], onChange: e => setForm({...form, [k]: e.target.value}) });

  // Payment method breakdown
  const methodCounts = payments.reduce((acc, p) => { acc[p.paymentMethod] = (acc[p.paymentMethod] || 0) + 1; return acc; }, {});

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={`₹${Number(revenue?.totalRevenue || 0).toLocaleString()}`} icon="💰" color="green" />
        <StatCard title="This Month" value={`₹${Number(revenue?.monthlyRevenue || 0).toLocaleString()}`} icon="📅" color="blue" />
        <StatCard title="Total Transactions" value={payments.length} icon="💳" color="purple" />
        <StatCard title="Paid" value={payments.filter(p => p.status === 'PAID').length} icon="✅" color="green" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(methodCounts).map(([method, count]) => (
          <div key={method} className="bg-gray-900 border border-gray-700 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-white">{count}</div>
            <div className="text-gray-400 text-sm">{method}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-white font-semibold">All Payments</h3>
        <Button onClick={() => setModalOpen(true)}>+ Record Payment</Button>
      </div>

      <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
        {loading ? <Spinner /> : <Table columns={cols} data={payments} />}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Record Payment" size="sm">
        <Select label="Member" {...f('memberId')}>
          <option value="">Select Member</option>
          {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </Select>
        <Select label="Subscription (optional)" {...f('subscriptionId')}>
          <option value="">None</option>
          {subs.filter(s => String(s.member?.id) === form.memberId).map(s => (
            <option key={s.id} value={s.id}>{s.plan?.name} ({s.status})</option>
          ))}
        </Select>
        <Input label="Amount (₹)" type="number" {...f('amount')} />
        <Select label="Payment Method" {...f('paymentMethod')}>
          {['CASH','CARD','UPI','NET_BANKING'].map(m => <option key={m} value={m}>{m}</option>)}
        </Select>
        <Select label="Status" {...f('status')}>
          {['PAID','PENDING','FAILED','REFUNDED'].map(s => <option key={s} value={s}>{s}</option>)}
        </Select>
        <Input label="Transaction Ref" {...f('transactionRef')} placeholder="Optional" />
        <div className="flex justify-end gap-3 mt-2">
          <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={save} disabled={saving || !form.memberId || !form.amount}>{saving ? 'Saving...' : 'Record'}</Button>
        </div>
      </Modal>
    </div>
  );
};

export default Payments;
