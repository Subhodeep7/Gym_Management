import React, { useEffect, useState } from 'react';
import { trainersApi } from '../services/api';
import { Modal, Table, Button, Badge, Input, Select, Textarea, Spinner } from '../components/common';

const empty = { name:'', email:'', phone:'', specialization:'', experienceYears:'', salary:'', hireDate:'', status:'ACTIVE', bio:'' };

const Trainers = () => {
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = async () => { setLoading(true); try { const r = await trainersApi.getAll(); setTrainers(r.data); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);

  const filtered = trainers.filter(t => t.name?.toLowerCase().includes(search.toLowerCase()));

  const openAdd = () => { setEditing(null); setForm(empty); setModalOpen(true); };
  const openEdit = (t) => { setEditing(t.id); setForm({...t, hireDate: t.hireDate || ''}); setModalOpen(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editing) await trainersApi.update(editing, form);
      else await trainersApi.create(form);
      setModalOpen(false); load();
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => { if (!window.confirm('Delete trainer?')) return; await trainersApi.delete(id); load(); };

  const f = (k) => ({ value: form[k], onChange: e => setForm({...form, [k]: e.target.value}) });

  const columns = [
    { key: 'name', label: 'Trainer', render: (v, r) => <div><p className="font-medium text-white">{v}</p><p className="text-gray-500 text-xs">{r.email}</p></div> },
    { key: 'specialization', label: 'Specialization' },
    { key: 'experienceYears', label: 'Experience', render: v => v ? `${v} yrs` : '—' },
    { key: 'salary', label: 'Salary', render: v => v ? `₹${Number(v).toLocaleString()}` : '—' },
    { key: 'status', label: 'Status', render: v => <Badge color={v === 'ACTIVE' ? 'green' : 'gray'}>{v}</Badge> },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search trainers..." className="bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 w-72" />
        <Button onClick={openAdd}>+ Add Trainer</Button>
      </div>
      <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
        {loading ? <Spinner /> : <Table columns={columns} data={filtered} actions={row => (
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => openEdit(row)}>Edit</Button>
            <Button size="sm" variant="danger" onClick={() => handleDelete(row.id)}>Delete</Button>
          </div>
        )} />}
      </div>
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Trainer' : 'Add Trainer'} size="lg">
        <div className="grid grid-cols-2 gap-x-4">
          <Input label="Name" {...f('name')} required />
          <Input label="Email" type="email" {...f('email')} />
          <Input label="Phone" {...f('phone')} />
          <Input label="Specialization" {...f('specialization')} placeholder="e.g. Strength Training" />
          <Input label="Experience (years)" type="number" {...f('experienceYears')} />
          <Input label="Salary (₹)" type="number" {...f('salary')} />
          <Input label="Hire Date" type="date" {...f('hireDate')} />
          <Select label="Status" {...f('status')}>
            <option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option>
          </Select>
          <div className="col-span-2"><Textarea label="Bio" {...f('bio')} placeholder="Brief bio..." /></div>
        </div>
        <div className="flex justify-end gap-3 mt-2">
          <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Trainer'}</Button>
        </div>
      </Modal>
    </div>
  );
};

export default Trainers;
