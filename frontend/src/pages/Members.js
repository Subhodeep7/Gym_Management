import React, { useEffect, useState } from 'react';
import { membersApi, trainersApi } from '../services/api';
import { Modal, Table, Button, Badge, Input, Select, Spinner } from '../components/common';

const STATUS_COLOR = { ACTIVE: 'green', INACTIVE: 'gray', SUSPENDED: 'red' };

const emptyForm = { name:'', email:'', phone:'', dateOfBirth:'', gender:'MALE', address:'', bloodGroup:'', heightCm:'', weightKg:'', joinDate:'', status:'ACTIVE', emergencyContact:'', trainer:null };

const Members = () => {
  const [members, setMembers] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [m, t] = await Promise.all([membersApi.getAll(), trainersApi.getAll()]);
      setMembers(m.data); setTrainers(t.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = members.filter(m => m.name?.toLowerCase().includes(search.toLowerCase()) || m.email?.toLowerCase().includes(search.toLowerCase()));

  const openAdd = () => { setEditing(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (m) => {
    setEditing(m.id);
    setForm({ ...m, trainer: m.trainer ? m.trainer.id : '', dateOfBirth: m.dateOfBirth || '', joinDate: m.joinDate || '' });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { ...form, trainer: form.trainer ? { id: parseInt(form.trainer) } : null };
      if (editing) await membersApi.update(editing, payload);
      else await membersApi.create(payload);
      setModalOpen(false); load();
    } catch (e) { alert('Error saving member'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this member?')) return;
    await membersApi.delete(id); load();
  };

  const columns = [
    { key: 'name', label: 'Name', render: (v, r) => (
      <div><p className="font-medium text-white">{v}</p><p className="text-gray-500 text-xs">{r.email}</p></div>
    )},
    { key: 'phone', label: 'Phone' },
    { key: 'trainer', label: 'Trainer', render: (v) => v?.name || <span className="text-gray-500">—</span> },
    { key: 'joinDate', label: 'Joined', render: v => v ? new Date(v).toLocaleDateString() : '—' },
    { key: 'status', label: 'Status', render: v => <Badge color={STATUS_COLOR[v]}>{v}</Badge> },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-3 flex-1 max-w-lg">
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search members..." className="flex-1 bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" />
        </div>
        <Button onClick={openAdd}>+ Add Member</Button>
      </div>

      <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
        {loading ? <Spinner /> : (
          <Table columns={columns} data={filtered} actions={row => (
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => openEdit(row)}>Edit</Button>
              <Button size="sm" variant="danger" onClick={() => handleDelete(row.id)}>Delete</Button>
            </div>
          )} />
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Member' : 'Add Member'} size="lg">
        <div className="grid grid-cols-2 gap-x-4">
          <Input label="Full Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          <Input label="Email" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          <Input label="Phone" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
          <Input label="Date of Birth" type="date" value={form.dateOfBirth} onChange={e => setForm({...form, dateOfBirth: e.target.value})} />
          <Select label="Gender" value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}>
            <option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option>
          </Select>
          <Select label="Status" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
            <option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="SUSPENDED">Suspended</option>
          </Select>
          <Input label="Blood Group" value={form.bloodGroup} onChange={e => setForm({...form, bloodGroup: e.target.value})} placeholder="e.g. A+" />
          <Input label="Height (cm)" type="number" value={form.heightCm} onChange={e => setForm({...form, heightCm: e.target.value})} />
          <Input label="Weight (kg)" type="number" value={form.weightKg} onChange={e => setForm({...form, weightKg: e.target.value})} />
          <Input label="Join Date" type="date" value={form.joinDate} onChange={e => setForm({...form, joinDate: e.target.value})} />
          <Input label="Emergency Contact" value={form.emergencyContact} onChange={e => setForm({...form, emergencyContact: e.target.value})} />
          <Select label="Assigned Trainer" value={form.trainer || ''} onChange={e => setForm({...form, trainer: e.target.value})}>
            <option value="">No Trainer</option>
            {trainers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
          <div className="col-span-2">
            <Input label="Address" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-2">
          <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Member'}</Button>
        </div>
      </Modal>
    </div>
  );
};

export default Members;
