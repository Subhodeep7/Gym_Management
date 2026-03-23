import React, { useEffect, useState } from 'react';
import { progressApi, membersApi, trainersApi } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Modal, Button, Input, Select, Badge, Spinner } from '../components/common';

const Progress = () => {
  const [members, setMembers] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [selectedMember, setSelectedMember] = useState('');
  const [progressData, setProgressData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ recordedById:'', weightKg:'', bodyFatPct:'', chestCm:'', waistCm:'', hipsCm:'', recordDate:'' });

  useEffect(() => {
    const load = async () => {
      const [m, t] = await Promise.all([membersApi.getAll(), trainersApi.getAll()]);
      setMembers(m.data); setTrainers(t.data);
    };
    load();
  }, []);

  useEffect(() => {
    if (!selectedMember) { setProgressData([]); return; }
    const load = async () => {
      setLoading(true);
      try { const r = await progressApi.getByMember(selectedMember); setProgressData(r.data); }
      finally { setLoading(false); }
    };
    load();
  }, [selectedMember]);

  const save = async () => {
    setSaving(true);
    try {
      const payload = {
        ...form,
        recordedBy: form.recordedById ? { id: parseInt(form.recordedById) } : null,
      };
      await progressApi.create(selectedMember, payload);
      setModalOpen(false);
      const r = await progressApi.getByMember(selectedMember);
      setProgressData(r.data);
    } finally { setSaving(false); }
  };

  const chartData = [...progressData].reverse().map(p => ({
    date: new Date(p.recordDate).toLocaleDateString('en-US', { month:'short', day:'numeric' }),
    Weight: p.weightKg,
    BMI: p.bmi,
    'Body Fat %': p.bodyFatPct,
  }));

  const latest = progressData[0];
  const f = k => ({ value: form[k]||'', onChange: e => setForm({...form,[k]:e.target.value}) });

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4 flex-wrap">
        <select
          value={selectedMember}
          onChange={e => setSelectedMember(e.target.value)}
          className="bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 min-w-64"
        >
          <option value="">Select a member to view progress</option>
          {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        {selectedMember && <Button onClick={() => setModalOpen(true)}>+ Add Progress Record</Button>}
      </div>

      {loading && <Spinner />}

      {!loading && selectedMember && progressData.length > 0 && (
        <>
          {latest && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {[
                ['Weight', `${latest.weightKg} kg`, 'text-blue-400'],
                ['BMI', latest.bmi, 'text-green-400'],
                ['Body Fat', latest.bodyFatPct ? `${latest.bodyFatPct}%` : '—', 'text-orange-400'],
                ['Waist', latest.waistCm ? `${latest.waistCm} cm` : '—', 'text-yellow-400'],
                ['Chest', latest.chestCm ? `${latest.chestCm} cm` : '—', 'text-purple-400'],
              ].map(([l,v,c]) => (
                <div key={l} className="bg-gray-900 border border-gray-700 rounded-xl p-4 text-center">
                  <div className={`text-xl font-bold ${c}`}>{v}</div>
                  <div className="text-gray-500 text-xs mt-1">{l}</div>
                  <div className="text-gray-600 text-xs">Latest</div>
                </div>
              ))}
            </div>
          )}

          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-4">Weight & BMI Trend</h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9ca3af" tick={{ fill:'#9ca3af', fontSize:12 }} />
                <YAxis stroke="#9ca3af" tick={{ fill:'#9ca3af', fontSize:12 }} />
                <Tooltip contentStyle={{ background:'#1f2937', border:'1px solid #374151', borderRadius:8, color:'#fff' }} />
                <Legend />
                <Line type="monotone" dataKey="Weight" stroke="#3b82f6" strokeWidth={2} dot={{ fill:'#3b82f6' }} />
                <Line type="monotone" dataKey="BMI" stroke="#10b981" strokeWidth={2} dot={{ fill:'#10b981' }} />
                <Line type="monotone" dataKey="Body Fat %" stroke="#f59e0b" strokeWidth={2} dot={{ fill:'#f59e0b' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-gray-700"><h3 className="text-white font-semibold">Progress History</h3></div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr className="border-b border-gray-700">
                  {['Date','Weight','BMI','Body Fat','Chest','Waist','Hips','Recorded By'].map(h => (
                    <th key={h} className="text-left text-gray-400 text-xs uppercase py-3 px-4">{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {progressData.map(p => (
                    <tr key={p.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                      <td className="py-3 px-4 text-sm text-gray-300">{new Date(p.recordDate).toLocaleDateString()}</td>
                      <td className="py-3 px-4 text-sm text-blue-400 font-medium">{p.weightKg} kg</td>
                      <td className="py-3 px-4 text-sm text-green-400">{p.bmi}</td>
                      <td className="py-3 px-4 text-sm text-gray-300">{p.bodyFatPct ? `${p.bodyFatPct}%` : '—'}</td>
                      <td className="py-3 px-4 text-sm text-gray-300">{p.chestCm ? `${p.chestCm}cm` : '—'}</td>
                      <td className="py-3 px-4 text-sm text-gray-300">{p.waistCm ? `${p.waistCm}cm` : '—'}</td>
                      <td className="py-3 px-4 text-sm text-gray-300">{p.hipsCm ? `${p.hipsCm}cm` : '—'}</td>
                      <td className="py-3 px-4 text-sm text-gray-400">{p.recordedBy?.name || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {!loading && selectedMember && progressData.length === 0 && (
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-12 text-center">
          <div className="text-5xl mb-3">📊</div>
          <p className="text-gray-400">No progress records yet.</p>
          <Button className="mt-4" onClick={() => setModalOpen(true)}>Add First Record</Button>
        </div>
      )}

      {!selectedMember && (
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-12 text-center">
          <div className="text-5xl mb-3">📈</div>
          <p className="text-gray-400">Select a member above to view their progress</p>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Progress Record" size="sm">
        <Input label="Record Date" type="date" {...f('recordDate')} />
        <Input label="Weight (kg)" type="number" step="0.1" {...f('weightKg')} />
        <Input label="Body Fat (%)" type="number" step="0.1" {...f('bodyFatPct')} />
        <Input label="Chest (cm)" type="number" step="0.1" {...f('chestCm')} />
        <Input label="Waist (cm)" type="number" step="0.1" {...f('waistCm')} />
        <Input label="Hips (cm)" type="number" step="0.1" {...f('hipsCm')} />
        <Select label="Recorded By (Trainer)" {...f('recordedById')}>
          <option value="">Select Trainer</option>
          {trainers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </Select>
        <p className="text-gray-500 text-xs mb-4">BMI will be auto-calculated from member's height</p>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={save} disabled={saving || !form.weightKg}>{saving ? 'Saving...' : 'Save Record'}</Button>
        </div>
      </Modal>
    </div>
  );
};

export default Progress;
