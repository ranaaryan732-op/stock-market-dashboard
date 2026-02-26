import { useState, useEffect } from 'react';
import api from '../services/api';
import TransactionTable from '../components/trading/TransactionTable';
import { 
  ShieldCheck, 
  Users, 
  ClipboardCheck, 
  Loader2, 
  AlertCircle,
  BarChart4,
  CheckCircle2,
  XCircle,
  Clock
} from 'lucide-react';
import { twMerge } from 'tailwind-merge';

const AdminPanelPage = () => {
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('transactions');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, transRes] = await Promise.all([
        api.get('/auth/users'),
        api.get('/transactions/admin')
      ]);
      setUsers(usersRes.data.data);
      setTransactions(transRes.data.data);
    } catch (err) {
      console.error("Error fetching admin data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAction = async (id, status) => {
    try {
      await api.put(`/transactions/${id}`, { status });
      // Refresh transactions
      const res = await api.get('/transactions/admin');
      setTransactions(res.data.data);
    } catch (err) {
      alert("Failed to update transaction status");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground">Initializing Admin Panel...</p>
      </div>
    );
  }

  const pendingCount = transactions.filter(t => t.status === 'pending').length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-primary" />
            Admin Control Center
          </h1>
          <p className="text-muted-foreground mt-1">Global oversight of users and trading activities</p>
        </div>
      </div>

      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab('transactions')}
          className={twMerge(
            "px-6 py-3 text-sm font-bold uppercase tracking-widest transition-all relative",
            activeTab === 'transactions' ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4" />
            Trades
            {pendingCount > 0 && <span className="bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded-full ml-1">{pendingCount}</span>}
          </div>
          {activeTab === 'transactions' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary"></div>}
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={twMerge(
            "px-6 py-3 text-sm font-bold uppercase tracking-widest transition-all relative",
            activeTab === 'users' ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Users
          </div>
          {activeTab === 'users' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary"></div>}
        </button>
      </div>

      {activeTab === 'transactions' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
             <StatCard label="Total Requests" value={transactions.length} icon={<BarChart4 />} />
             <StatCard label="Pending" value={pendingCount} icon={<Clock />} color="text-amber-500" />
             <StatCard label="Approved" value={transactions.filter(t => t.status === 'approved').length} icon={<CheckCircle2 />} color="text-green-500" />
             <StatCard label="Rejected" value={transactions.filter(t => t.status === 'rejected').length} icon={<XCircle />} color="text-red-500" />
          </div>
          <div className="bg-background rounded-2xl overflow-hidden shadow-sm border border-border/50">
            <TransactionTable transactions={transactions} isAdmin={true} onAction={handleAction} />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="glass p-6 rounded-2xl border border-border/50">
                <div className="flex items-center gap-4 mb-4">
                  <div className="bg-primary/10 p-3 rounded-xl">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{users.length}</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Total Platform Users</div>
                  </div>
                </div>
             </div>
             <div className="glass p-6 rounded-2xl border border-border/50">
                <div className="flex items-center gap-4 mb-4">
                  <div className="bg-primary/10 p-3 rounded-xl">
                    <ShieldCheck className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{users.filter(u => u.role === 'admin').length}</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Administrators</div>
                  </div>
                </div>
             </div>
          </div>

          <div className="rounded-xl border border-border/50 overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground uppercase text-[10px] tracking-widest font-bold">
                <tr>
                  <th className="px-6 py-4">Username</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-accent/30 transition-colors">
                    <td className="px-6 py-4 font-bold">{u.username}</td>
                    <td className="px-6 py-4 text-muted-foreground">{u.email}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={twMerge(
                        "text-[10px] font-bold uppercase px-2 py-0.5 rounded border",
                        u.role === 'admin' ? "bg-primary/10 text-primary border-primary/20" : "bg-muted text-muted-foreground border-border"
                      )}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ label, value, icon, color = "text-primary" }) => (
  <div className="glass p-4 rounded-xl border border-border/50">
    <div className="flex items-center justify-between mb-2">
      <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{label}</span>
      <div className={twMerge("h-4 w-4", color)}>{icon}</div>
    </div>
    <div className="text-2xl font-bold">{value}</div>
  </div>
);

export default AdminPanelPage;
