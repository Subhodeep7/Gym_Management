import React, { useEffect, useState } from 'react';
import { workoutsApi } from '../services/api';
import { Modal, Button, Badge, Input, Select, Textarea, Spinner } from '../components/common';

const CAT_COLOR = { CARDIO:'blue', STRENGTH:'red', FLEXIBILITY:'green', HIIT:'orange', YOGA:'purple' };
const DIFF_COLOR = { BEGINNER:'green', INTERMEDIATE:'yellow', ADVANCED:'red' };
const CATEGORIES = ['CARDIO','STRENGTH','FLEXIBILITY','HIIT','YOGA'];

const empty = { name:'', category:'CARDIO', muscleGroup:'', sets:'', reps:'', durationMin:'', caloriesBurn:'', difficulty:'BEGINNER', description:'' };

const Workouts = () => {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = async () => { setLoading(true); try { const r = await workoutsApi.getAll(); setWorkouts(r.data); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);

  const filtered = filter === 'ALL' ? workouts : workouts.filter(w => w.category === filter);

  const openAdd = () => { setEditing(null); setForm(empty); setModalOpen(true); };
  const openEdit = (w) => { setEditing(w.id); setForm(w); setModalOpen(true); };

  const save = async () => {
    setSaving(true);
    try {
      if (editing) await workoutsApi.update(editing, form);
      else await workoutsApi.create(form);
      setModalOpen(false); load();
    } finally { setSaving(false); }
  };

  const del = async (id) => { if (!window.confirm('Delete workout?')) return; await workoutsApi.delete(id); load(); };
  const f = k => ({ value: form[k] || '', onChange: e => setForm({...form, [k]: e.target.value}) });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilter('ALL')} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter==='ALL' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}>All</button>
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setFilter(c)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter===c ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}>{c}</button>
          ))}
        </div>
        <Button onClick={openAdd}>+ Add Workout</Button>
      </div>

      {loading ? <Spinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(w => (
            <div key={w.id} className="bg-gray-900 border border-gray-700 rounded-2xl p-5 hover:border-gray-600 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="text-white font-semibold">{w.name}</h4>
                  <p className="text-gray-400 text-sm">{w.muscleGroup}</p>
                </div>
                <Badge color={CAT_COLOR[w.category]}>{w.category}</Badge>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {w.sets && <div className="bg-gray-800 rounded-lg p-2 text-center"><div className="text-white font-bold">{w.sets}</div><div className="text-gray-500 text-xs">Sets</div></div>}
                {w.reps && <div className="bg-gray-800 rounded-lg p-2 text-center"><div className="text-white font-bold">{w.reps}</div><div className="text-gray-500 text-xs">Reps</div></div>}
                {w.durationMin && <div className="bg-gray-800 rounded-lg p-2 text-center"><div className="text-white font-bold">{w.durationMin}</div><div className="text-gray-500 text-xs">Min</div></div>}
              </div>
              <div className="flex items-center justify-between mb-3">
                <Badge color={DIFF_COLOR[w.difficulty]}>{w.difficulty}</Badge>
                {w.caloriesBurn && <span className="text-orange-400 text-sm">🔥 {w.caloriesBurn} cal</span>}
              </div>
              {w.description && <p className="text-gray-500 text-xs mb-3 line-clamp-2">{w.description}</p>}
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => openEdit(w)}>Edit</Button>
                <Button size="sm" variant="danger" onClick={() => del(w.id)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Workout' : 'Add Workout'} size="lg">
        <div className="grid grid-cols-2 gap-x-4">
          <Input label="Name" {...f('name')} required />
          <Select label="Category" {...f('category')}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Input label="Muscle Group" {...f('muscleGroup')} placeholder="e.g. Chest, Back" />
          <Select label="Difficulty" {...f('difficulty')}>
            {['BEGINNER','INTERMEDIATE','ADVANCED'].map(d => <option key={d} value={d}>{d}</option>)}
          </Select>
          <Input label="Sets" type="number" {...f('sets')} />
          <Input label="Reps" type="number" {...f('reps')} />
          <Input label="Duration (min)" type="number" {...f('durationMin')} />
          <Input label="Calories Burned" type="number" {...f('caloriesBurn')} />
          <div className="col-span-2"><Textarea label="Description" {...f('description')} /></div>
        </div>
        <div className="flex justify-end gap-3 mt-2">
          <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save Workout'}</Button>
        </div>
      </Modal>
    </div>
  );
};

export default Workouts;
