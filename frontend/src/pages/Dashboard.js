import React, { useEffect, useState } from 'react';
import { StatCard, Spinner, Badge } from '../components/common';
import { dashboardApi, paymentsApi, subscriptionsApi } from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [expiring, setExpiring] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [s, r, e] = await Promise.all([
          dashboardApi.getStats(),
          paymentsApi.revenueSummary(),
          subscriptionsApi.expiringSoon(),
        ]);
        setStats(s.data);
        setRevenue(r.data);
        setExpiring(e.data);
      } catch {}
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Members" value={stats?.totalMembers ?? 0} icon="👥" color="blue" subtitle={`${stats?.activeMembers ?? 0} active`} />
        <StatCard title="Total Trainers" value={stats?.totalTrainers ?? 0} icon="💪" color="purple" subtitle={`${stats?.activeTrainers ?? 0} active`} />
        <StatCard title="Active Subscriptions" value={stats?.activeSubscriptions ?? 0} icon="📋" color="green" />
        <StatCard title="Today's Attendance" value={stats?.todayAttendance ?? 0} icon="✅" color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <StatCard title="Total Revenue" value={`₹${(revenue?.totalRevenue ?? 0).toLocaleString()}`} icon="💰" color="green" subtitle="All time" />
        <StatCard title="Monthly Revenue" value={`₹${(revenue?.monthlyRevenue ?? 0).toLocaleString()}`} icon="📈" color="blue" subtitle="This month" />
        <StatCard title="New Members" value={stats?.newMembersThisMonth ?? 0} icon="🆕" color="purple" subtitle="This month" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-4">Recent Payments</h3>
          <div className="space-y-3">
            {(revenue?.recentPayments ?? []).length === 0
              ? <p className="text-gray-500 text-sm text-center py-6">No payments yet</p>
              : (revenue?.recentPayments ?? []).map(p => (
              <div key={p.id} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
                <div>
                  <p className="text-white text-sm font-medium">{p.member?.name}</p>
                  <p className="text-gray-400 text-xs">{p.paymentMethod} · {new Date(p.paymentDate).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-green-400 font-semibold">₹{p.amount}</p>
                  <Badge color={p.status === 'PAID' ? 'green' : 'red'}>{p.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-4">⚠️ Expiring Subscriptions</h3>
          <div className="space-y-3">
            {expiring.length === 0
              ? <p className="text-gray-500 text-sm text-center py-6">No subscriptions expiring soon</p>
              : expiring.map(s => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
                <div>
                  <p className="text-white text-sm font-medium">{s.member?.name}</p>
                  <p className="text-gray-400 text-xs">{s.plan?.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-orange-400 text-sm font-medium">Expires {new Date(s.endDate).toLocaleDateString()}</p>
                  <Badge color="orange">EXPIRING</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
