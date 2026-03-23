import React, { useEffect, useState } from 'react';
import { dietPlansApi, trainersApi } from '../services/api';
import { Modal, Table, Button, Badge, Input, Select, Textarea, Spinner } from '../components/common';

const GOAL_COLOR = { WEIGHT_LOSS:'orange', MUSCLE_GAIN:'blue', MAINTENANCE:'green', ENDURANCE:'purple' };
const MEAL_TYPES = ['BREAKFAST','LUNCH','DINNER','PRE_WORKOUT','POST_WORKOUT','SNACK'];

const emptyPlan = { name:'', goal:'WEIGHT_LOSS', totalCalories:'', proteinG:'', carbsG:'', fatsG:'', description:'', createdBy:null, meals:[] };
const emptyMeal = { mealType:'BREAKFAST', foodItems:'', calories:'', proteinG:'', carbsG:'', fatsG:'' };

const DietPlans = () => {
  const [plans, setPlans] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewPlan, setViewPlan] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyPlan);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { const [p,t] = await Promise.all([dietPlansApi.getAll(), trainersApi.getAll()]); setPlans(p.data); setTrainers(t.data); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); setForm({...emptyPlan, meals:[]}); setModalOpen(true); };
  const openEdit = (p) => { setEditing(p.id); setForm({...p, createdBy: p.createdBy?.id || ''}); setModalOpen(true); };

  const addMeal = () => setForm({...form, meals: [...form.meals, {...emptyMeal}]});
  const updateMeal = (i, k, v) => { const m = [...form.meals]; m[i] = {...m[i], [k]: v}; setForm({...form, meals: m}); };
  const removeMeal = (i) => { const m = [...form.meals]; m.splice(i,1); setForm({...form, meals: m}); };

  const save = async () => {
    setSaving(true);
    try {
      const payload = { ...form, createdBy: form.createdBy ? { id: parseInt(form.createdBy) } : null };
      if (editing) await dietPlansApi.update(editing, payload);
      else await dietPlansApi.create(payload);
      setModalOpen(false); load();
    } finally { setSaving(false); }
  };

  const del = async (id) => { if (!window.confirm('Delete plan?')) return; await dietPlansApi.delete(id); load(); };
  const f = k => ({ value: form[k] || '', onChange: e => setForm({...form, [k]: e.target.value}) });

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h3 className="text-white font-semibold text-lg">Diet Plans ({plans.length})</h3>
        <Button onClick={openAdd}>+ New Diet Plan</Button>
      </div>

      {loading ? <Spinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.map(p => (
            <div key={p.id} className="bg-gray-900 border border-gray-700 rounded-2xl p-5 hover:border-gray-600 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="text-white font-semibold">{p.name}</h4>
                  <p className="text-gray-400 text-xs mt-0.5">by {p.createdBy?.name || 'Unknown'}</p>
                </div>
                <Badge color={GOAL_COLOR[p.goal]}>{p.goal?.replace('_',' ')}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="bg-gray-800 rounded-lg p-2 text-center"><div className="text-white font-bold">{p.totalCalories}</div><div className="text-gray-500 text-xs">Calories</div></div>
                <div className="bg-gray-800 rounded-lg p-2 text-center"><div className="text-blue-400 font-bold">{p.proteinG}g</div><div className="text-gray-500 text-xs">Protein</div></div>
                <div className="bg-gray-800 rounded-lg p-2 text-center"><div className="text-yellow-400 font-bold">{p.carbsG}g</div><div className="text-gray-500 text-xs">Carbs</div></div>
                <div className="bg-gray-800 rounded-lg p-2 text-center"><div className="text-red-400 font-bold">{p.fatsG}g</div><div className="text-gray-500 text-xs">Fats</div></div>
              </div>
              <p className="text-gray-500 text-xs mb-3">{p.meals?.length || 0} meals • {p.description}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => setViewPlan(p)}>View</Button>
                <Button size="sm" variant="ghost" onClick={() => openEdit(p)}>Edit</Button>
                <Button size="sm" variant="danger" onClick={() => del(p.id)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View Modal */}
      <Modal isOpen={!!viewPlan} onClose={() => setViewPlan(null)} title={viewPlan?.name} size="lg">
        {viewPlan && (
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-3">
              {[['Calories', viewPlan.totalCalories, 'text-white'],['Protein', `${viewPlan.proteinG}g`, 'text-blue-400'],['Carbs', `${viewPlan.carbsG}g`, 'text-yellow-400'],['Fats', `${viewPlan.fatsG}g`, 'text-red-400']].map(([l,v,c]) => (
                <div key={l} className="bg-gray-800 rounded-xl p-3 text-center"><div className={`text-xl font-bold ${c}`}>{v}</div><div className="text-gray-500 text-xs">{l}</div></div>
              ))}
            </div>
            <div className="space-y-3">
              {(viewPlan.meals || []).map((m, i) => (
                <div key={i} className="bg-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-center mb-2">
                    <Badge color="blue">{m.mealType}</Badge>
                    <span className="text-orange-400 text-sm">🔥 {m.calories} cal</span>
                  </div>
                  <p className="text-gray-300 text-sm">{m.foodItems}</p>
                  <div className="flex gap-4 mt-2 text-xs text-gray-500">
                    <span>P: {m.proteinG}g</span><span>C: {m.carbsG}g</span><span>F: {m.fatsG}g</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* Edit/Add Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Diet Plan' : 'New Diet Plan'} size="xl">
        <div className="grid grid-cols-2 gap-x-4 mb-4">
          <Input label="Plan Name" {...f('name')} />
          <Select label="Goal" {...f('goal')}>
            {['WEIGHT_LOSS','MUSCLE_GAIN','MAINTENANCE','ENDURANCE'].map(g => <option key={g} value={g}>{g.replace('_',' ')}</option>)}
          </Select>
          <Input label="Total Calories" type="number" {...f('totalCalories')} />
          <Select label="Created By (Trainer)" value={form.createdBy || ''} onChange={e => setForm({...form, createdBy: e.target.value})}>
            <option value="">Select Trainer</option>
            {trainers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
          <Input label="Protein (g)" type="number" {...f('proteinG')} />
          <Input label="Carbs (g)" type="number" {...f('carbsG')} />
          <Input label="Fats (g)" type="number" {...f('fatsG')} />
          <div className="col-span-2"><Textarea label="Description" {...f('description')} /></div>
        </div>

        <div className="border-t border-gray-700 pt-4">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-white font-medium">Meals ({form.meals?.length || 0})</h4>
            <Button size="sm" variant="secondary" onClick={addMeal}>+ Add Meal</Button>
          </div>
          {(form.meals || []).map((meal, i) => (
            <div key={i} className="bg-gray-800 rounded-xl p-4 mb-3">
              <div className="grid grid-cols-3 gap-2 mb-2">
                <Select value={meal.mealType} onChange={e => updateMeal(i,'mealType',e.target.value)}>
                  {MEAL_TYPES.map(m => <option key={m} value={m}>{m}</option>)}
                </Select>
                <Input placeholder="Calories" type="number" value={meal.calories||''} onChange={e => updateMeal(i,'calories',e.target.value)} />
                <Button size="sm" variant="danger" onClick={() => removeMeal(i)}>Remove</Button>
              </div>
              <Textarea placeholder="Food items..." value={meal.foodItems||''} onChange={e => updateMeal(i,'foodItems',e.target.value)} />
              <div className="grid grid-cols-3 gap-2">
                <Input placeholder="Protein (g)" type="number" value={meal.proteinG||''} onChange={e => updateMeal(i,'proteinG',e.target.value)} />
                <Input placeholder="Carbs (g)" type="number" value={meal.carbsG||''} onChange={e => updateMeal(i,'carbsG',e.target.value)} />
                <Input placeholder="Fats (g)" type="number" value={meal.fatsG||''} onChange={e => updateMeal(i,'fatsG',e.target.value)} />
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-3 mt-2">
          <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save Plan'}</Button>
        </div>
      </Modal>
    </div>
  );
};

export default DietPlans;
