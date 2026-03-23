import React, { useEffect, useState } from 'react';
import { plansApi, subscriptionsApi, membersApi } from '../services/api';
import { Modal, Table, Button, Badge, Input, Select, Textarea, Spinner } from '../components/common';

const Subscriptions = () => {
  const [plans, setPlans] = useState([]);
  const [subs, setSubs] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [planModal, setPlanModal] = useState(false);
  const [enrollModal, setEnrollModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [planForm, setPlanForm] = useState({ name:'', durationDays:'', price:'', description:'', features:'', isActive:true });
  const [enrollForm, setEnrollForm] = useState({ memberId:'', planId:'' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [p, s, m] = await Promise.all([plansApi.getAll(), subscriptionsApi.getAll(), membersApi.getAll()]);
      setPlans(p.data); setSubs(s.data); setMembers(m.data);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openPlan = (plan) => {
    if (plan) { setEditingPlan(plan.id); setPlanForm(plan); }
    else { setEditingPlan(null); setPlanForm({ name:'', durationDays:'', price:'', description:'', features:'', isActive:true }); }
    setPlanModal(true);
  };

  const savePlan = async () => {
    setSaving(true);
    try {
      if (editingPlan) await plansApi.update(editingPlan, planForm);
      else await plansApi.create(planForm);
      setPlanModal(false); load();
    } finally { setSaving(false); }
  };

  const deletePlan = async (id) => { if (!window.confirm('Delete plan?')) return; await plansApi.delete(id); load(); };

  const enroll = async () => {
    setSaving(true);
    try { await subscriptionsApi.enroll(enrollForm); setEnrollModal(false); load(); }
    finally { setSaving(false); }
  };

  const subCols = [
    { key: 'member', label: 'Member', render: v => <span className="text-white font-medium">{v?.name}</span> },
    { key: 'plan', label: 'Plan', render: v => v?.name },
    { key: 'startDate', label: 'Start', render: v => v ? new Date(v).toLocaleDateString() : '—' },
    { key: 'endDate', label: 'End', render: v => v ? new Date(v).toLocaleDateString() : '—' },
    { key: 'status', label: 'Status', render: v => <Badge color={v==='ACTIVE'?'green':v==='EXPIRED'?'red':'gray'}>{v}</Badge> },
  ];

  const pf = k => ({ value: planForm[k], onChange: e => setPlanForm({...planForm, [k]: e.target.value}) });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-semibold text-lg">Subscription Plans</h3>
        <Button onClick={() => openPlan(null)}>+ New Plan</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {loading ? <Spinner /> : plans.map(plan => (
          <div key={plan.id} className="bg-gray-900 border border-gray-700 rounded-2xl p-6 hover:border-blue-500/50 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <h4 className="text-white font-semibold text-lg">{plan.name}</h4>
              <Badge color={plan.isActive ? 'green' : 'gray'}>{plan.isActive ? 'ACTIVE' : 'INACTIVE'}</Badge>
            </div>
            <div className="text-3xl font-bold text-blue-400 mb-1">₹{Number(plan.price).toLocaleString()}</div>
            <p className="text-gray-400 text-sm mb-3">{plan.durationDays} days</p>
            <p className="text-gray-500 text-sm mb-4">{plan.description}</p>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => openPlan(plan)}>Edit</Button>
              <Button size="sm" variant="danger" onClick={() => deletePlan(plan.id)}>Delete</Button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-white font-semibold text-lg">Member Subscriptions</h3>
        <Button onClick={() => setEnrollModal(true)}>+ Enroll Member</Button>
      </div>

      <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
        {loading ? <Spinner /> : <Table columns={subCols} data={subs} />}
      </div>

      <Modal isOpen={planModal} onClose={() => setPlanModal(false)} title={editingPlan ? 'Edit Plan' : 'New Plan'}>
        <div className="grid grid-cols-2 gap-x-4">
          <Input label="Plan Name" {...pf('name')} />
          <Input label="Duration (days)" type="number" {...pf('durationDays')} />
          <Input label="Price (₹)" type="number" {...pf('price')} />
          <Select label="Status" value={planForm.isActive} onChange={e => setPlanForm({...planForm, isActive: e.target.value === 'true'})}>
            <option value="true">Active</option><option value="false">Inactive</option>
          </Select>
          <div className="col-span-2"><Textarea label="Description" {...pf('description')} /></div>
          <div className="col-span-2"><Textarea label="Features" {...pf('features')} placeholder="List features..." /></div>
        </div>
        <div className="flex justify-end gap-3 mt-2">
          <Button variant="ghost" onClick={() => setPlanModal(false)}>Cancel</Button>
          <Button onClick={savePlan} disabled={saving}>{saving ? 'Saving...' : 'Save Plan'}</Button>
        </div>
      </Modal>

      <Modal isOpen={enrollModal} onClose={() => setEnrollModal(false)} title="Enroll Member" size="sm">
        <Select label="Member" value={enrollForm.memberId} onChange={e => setEnrollForm({...enrollForm, memberId: e.target.value})}>
          <option value="">Select Member</option>
          {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </Select>
        <Select label="Plan" value={enrollForm.planId} onChange={e => setEnrollForm({...enrollForm, planId: e.target.value})}>
          <option value="">Select Plan</option>
          {plans.map(p => <option key={p.id} value={p.id}>{p.name} – ₹{p.price}</option>)}
        </Select>
        <div className="flex justify-end gap-3 mt-2">
          <Button variant="ghost" onClick={() => setEnrollModal(false)}>Cancel</Button>
          <Button onClick={enroll} disabled={saving || !enrollForm.memberId || !enrollForm.planId}>{saving ? 'Enrolling...' : 'Enroll'}</Button>
        </div>
      </Modal>
    </div>
  );
};

export default Subscriptions;
