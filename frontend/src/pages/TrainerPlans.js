import React, { useEffect, useState } from 'react';
import { trainerPlansApi, trainersApi, membersApi, workoutsApi, dietPlansApi } from '../services/api';
import { Modal, Button, Badge, Input, Select, Spinner } from '../components/common';

const DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];
const STATUS_COLOR = { ACTIVE:'green', COMPLETED:'blue', CANCELLED:'red' };

const emptyForm = { trainerId:'', memberId:'', name:'', goal:'', startDate:'', endDate:'', dietPlanId:'', status:'ACTIVE', schedules:[] };

const TrainerPlans = () => {
  const [plans, setPlans] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [members, setMembers] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [dietPlans, setDietPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewPlan, setViewPlan] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [p,t,m,w,d] = await Promise.all([trainerPlansApi.getAll(), trainersApi.getAll(), membersApi.getAll(), workoutsApi.getAll(), dietPlansApi.getAll()]);
      setPlans(p.data); setTrainers(t.data); setMembers(m.data); setWorkouts(w.data); setDietPlans(d.data);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); setForm({...emptyForm, schedules:[]}); setModalOpen(true); };
  const openEdit = (p) => {
    setEditing(p.id);
    setForm({ ...p, trainerId: p.trainer?.id || '', memberId: p.member?.id || '', dietPlanId: p.dietPlan?.id || '',
      schedules: (p.schedules||[]).map(s => ({...s, workoutId: s.workout?.id || ''})) });
    setModalOpen(true);
  };

  const addSchedule = () => setForm({...form, schedules:[...form.schedules, { dayOfWeek:'MONDAY', workoutId:'', setsOverride:'', repsOverride:'' }]});
  const updateSched = (i,k,v) => { const s=[...form.schedules]; s[i]={...s[i],[k]:v}; setForm({...form,schedules:s}); };
  const removeSched = (i) => { const s=[...form.schedules]; s.splice(i,1); setForm({...form,schedules:s}); };

  const save = async () => {
    setSaving(true);
    try {
      const payload = {
        ...form,
        trainer: form.trainerId ? { id: parseInt(form.trainerId) } : null,
        member: form.memberId ? { id: parseInt(form.memberId) } : null,
        dietPlan: form.dietPlanId ? { id: parseInt(form.dietPlanId) } : null,
        schedules: form.schedules.map(s => ({ ...s, workout: s.workoutId ? { id: parseInt(s.workoutId) } : null }))
      };
      if (editing) await trainerPlansApi.update(editing, payload);
      else await trainerPlansApi.create(payload);
      setModalOpen(false); load();
    } finally { setSaving(false); }
  };

  const del = async (id) => { if (!window.confirm('Delete plan?')) return; await trainerPlansApi.delete(id); load(); };
  const f = k => ({ value: form[k]||'', onChange: e => setForm({...form,[k]:e.target.value}) });

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h3 className="text-white font-semibold text-lg">Trainer Plans ({plans.length})</h3>
        <Button onClick={openAdd}>+ New Plan</Button>
      </div>

      {loading ? <Spinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.map(p => (
            <div key={p.id} className="bg-gray-900 border border-gray-700 rounded-2xl p-5 hover:border-gray-600 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="text-white font-semibold">{p.name}</h4>
                  <p className="text-gray-400 text-xs">{p.trainer?.name} → {p.member?.name}</p>
                </div>
                <Badge color={STATUS_COLOR[p.status]}>{p.status}</Badge>
              </div>
              <p className="text-gray-500 text-sm mb-2">🎯 {p.goal}</p>
              <div className="text-xs text-gray-500 mb-3">{p.startDate} – {p.endDate}</div>
              <p className="text-gray-400 text-xs mb-3">{p.schedules?.length || 0} workout sessions · Diet: {p.dietPlan?.name || 'None'}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => setViewPlan(p)}>View Schedule</Button>
                <Button size="sm" variant="ghost" onClick={() => openEdit(p)}>Edit</Button>
                <Button size="sm" variant="danger" onClick={() => del(p.id)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View Weekly Schedule */}
      <Modal isOpen={!!viewPlan} onClose={() => setViewPlan(null)} title={`${viewPlan?.name} – Weekly Schedule`} size="lg">
        {viewPlan && (
          <div className="grid grid-cols-1 gap-2">
            {DAYS.map(day => {
              const dayScheds = (viewPlan.schedules||[]).filter(s => s.dayOfWeek === day);
              return (
                <div key={day} className={`flex items-start gap-3 p-3 rounded-xl ${dayScheds.length ? 'bg-gray-800' : 'bg-gray-900 opacity-50'}`}>
                  <div className="w-24 text-xs font-semibold text-blue-400 pt-0.5">{day}</div>
                  <div className="flex-1">
                    {dayScheds.length === 0
                      ? <span className="text-gray-600 text-sm">Rest Day</span>
                      : dayScheds.map((s,i) => (
                        <div key={i} className="text-sm text-white">
                          {s.workout?.name}
                          {(s.setsOverride || s.repsOverride) && <span className="text-gray-400 ml-2 text-xs">{s.setsOverride && `${s.setsOverride} sets`} {s.repsOverride && `× ${s.repsOverride} reps`}</span>}
                        </div>
                      ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Modal>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Plan' : 'New Trainer Plan'} size="xl">
        <div className="grid grid-cols-2 gap-x-4 mb-4">
          <Input label="Plan Name" {...f('name')} />
          <Input label="Goal" {...f('goal')} placeholder="e.g. Build muscle mass" />
          <Select label="Trainer" {...f('trainerId')}>
            <option value="">Select Trainer</option>
            {trainers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
          <Select label="Member" {...f('memberId')}>
            <option value="">Select Member</option>
            {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </Select>
          <Input label="Start Date" type="date" {...f('startDate')} />
          <Input label="End Date" type="date" {...f('endDate')} />
          <Select label="Diet Plan" {...f('dietPlanId')}>
            <option value="">No Diet Plan</option>
            {dietPlans.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
          <Select label="Status" {...f('status')}>
            {['ACTIVE','COMPLETED','CANCELLED'].map(s => <option key={s} value={s}>{s}</option>)}
          </Select>
        </div>

        <div className="border-t border-gray-700 pt-4">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-white font-medium">Workout Schedule ({form.schedules?.length || 0})</h4>
            <Button size="sm" variant="secondary" onClick={addSchedule}>+ Add Day</Button>
          </div>
          {(form.schedules||[]).map((s, i) => (
            <div key={i} className="bg-gray-800 rounded-xl p-3 mb-2 grid grid-cols-4 gap-2 items-end">
              <Select value={s.dayOfWeek} onChange={e => updateSched(i,'dayOfWeek',e.target.value)}>
                {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
              </Select>
              <Select value={s.workoutId||''} onChange={e => updateSched(i,'workoutId',e.target.value)}>
                <option value="">Select Workout</option>
                {workouts.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
              </Select>
              <Input placeholder="Sets override" type="number" value={s.setsOverride||''} onChange={e => updateSched(i,'setsOverride',e.target.value)} />
              <div className="flex gap-2">
                <Input placeholder="Reps override" type="number" value={s.repsOverride||''} onChange={e => updateSched(i,'repsOverride',e.target.value)} />
                <Button size="sm" variant="danger" onClick={() => removeSched(i)}>✕</Button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-3 mt-3">
          <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save Plan'}</Button>
        </div>
      </Modal>
    </div>
  );
};

export default TrainerPlans;
