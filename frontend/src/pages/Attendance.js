import React, { useEffect, useState } from 'react';
import { attendanceApi, membersApi } from '../services/api';
import { Table, Button, Badge, StatCard, Spinner } from '../components/common';

const Attendance = () => {
  const [today, setToday] = useState([]);
  const [all, setAll] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('today');
  const [actionLoading, setActionLoading] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const [t, a, m] = await Promise.all([attendanceApi.getToday(), attendanceApi.getAll(), membersApi.getAll()]);
      setToday(t.data); setAll(a.data); setMembers(m.data);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const checkedInIds = new Set(today.filter(a => !a.checkOut).map(a => a.member?.id));

  const handleCheckIn = async (memberId) => {
    setActionLoading(p => ({...p, [memberId]: 'in'}));
    try { await membersApi.checkIn(memberId); await load(); } catch(e) { alert(e.response?.data?.error || 'Error'); }
    finally { setActionLoading(p => ({...p, [memberId]: null})); }
  };

  const handleCheckOut = async (memberId) => {
    setActionLoading(p => ({...p, [memberId]: 'out'}));
    try { await membersApi.checkOut(memberId); await load(); } catch(e) { alert(e.response?.data?.error || 'Error'); }
    finally { setActionLoading(p => ({...p, [memberId]: null})); }
  };

  const todayCols = [
    { key: 'member', label: 'Member', render: v => <span className="text-white font-medium">{v?.name}</span> },
    { key: 'checkIn', label: 'Check In', render: v => <span className="text-green-400">{v ? new Date(v).toLocaleTimeString() : '—'}</span> },
    { key: 'checkOut', label: 'Check Out', render: v => <span className="text-red-400">{v ? new Date(v).toLocaleTimeString() : <Badge color="green">Still In</Badge>}</span> },
    { key: 'checkIn', label: 'Duration', render: (_, r) => {
      if (!r.checkOut) return <Badge color="blue">Active</Badge>;
      const mins = Math.round((new Date(r.checkOut) - new Date(r.checkIn)) / 60000);
      return <span className="text-gray-300">{mins} min</span>;
    }},
  ];

  const memberCols = [
    { key: 'name', label: 'Member', render: (v,r) => <div><p className="text-white font-medium">{v}</p><p className="text-gray-500 text-xs">{r.email}</p></div> },
    { key: 'status', label: 'Status', render: v => <Badge color={v==='ACTIVE'?'green':v==='INACTIVE'?'gray':'red'}>{v}</Badge> },
    { key: 'id', label: 'Gym Status', render: (_, r) => (
      checkedInIds.has(r.id)
        ? <Badge color="green">✓ Inside</Badge>
        : <Badge color="gray">Outside</Badge>
    )},
  ];

  const currentlyIn = today.filter(a => !a.checkOut).length;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-4">
        <StatCard title="Today's Check-ins" value={today.length} icon="✅" color="green" />
        <StatCard title="Currently Inside" value={currentlyIn} icon="🏋️" color="blue" />
        <StatCard title="Checked Out" value={today.length - currentlyIn} icon="🚪" color="gray" />
      </div>

      <div className="flex gap-2 border-b border-gray-700 pb-2">
        {['today','members','log'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${tab===t ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}>
            {t === 'today' ? "Today's Log" : t === 'members' ? 'Check-in Members' : 'All History'}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : (
        <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
          {tab === 'today' && <Table columns={todayCols} data={today} />}
          {tab === 'members' && (
            <Table columns={memberCols} data={members.filter(m => m.status === 'ACTIVE')} actions={row => (
              <div className="flex gap-2">
                {!checkedInIds.has(row.id)
                  ? <Button size="sm" variant="success" onClick={() => handleCheckIn(row.id)} disabled={actionLoading[row.id]}>
                      {actionLoading[row.id] === 'in' ? '...' : '→ Check In'}
                    </Button>
                  : <Button size="sm" variant="danger" onClick={() => handleCheckOut(row.id)} disabled={actionLoading[row.id]}>
                      {actionLoading[row.id] === 'out' ? '...' : '← Check Out'}
                    </Button>
                }
              </div>
            )} />
          )}
          {tab === 'log' && (
            <Table columns={[
              { key: 'member', label: 'Member', render: v => v?.name },
              { key: 'checkIn', label: 'Check In', render: v => v ? new Date(v).toLocaleString() : '—' },
              { key: 'checkOut', label: 'Check Out', render: v => v ? new Date(v).toLocaleString() : <Badge color="green">Active</Badge> },
            ]} data={[...all].reverse()} />
          )}
        </div>
      )}
    </div>
  );
};

export default Attendance;
