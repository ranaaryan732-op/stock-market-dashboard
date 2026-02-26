import { useState, useEffect } from 'react';
import api from '../services/api';
import TransactionTable from '../components/trading/TransactionTable';
import { History, LayoutDashboard, Wallet, Loader2, FileDown } from 'lucide-react';

const UserPanelPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const fetchMyTransactions = async () => {
      try {
        const res = await api.get('/transactions');
        setTransactions(res.data.data);
      } catch (err) {
        console.error("Error fetching transactions", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyTransactions();
  }, []);

  const handleExport = async () => {
    if (transactions.length === 0) return;
    setExporting(true);
    try {
      const res = await api.get('/transactions/export');
      if (res.data.success && res.data.downloadUrl) {
        // Open the signed URL in a new tab to trigger download
        window.open(res.data.downloadUrl, '_blank');
      }
    } catch (err) {
      console.error("Error exporting trades", err);
      alert("Failed to generate export. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground">Fetching your trade records...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Trading Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage your orders and view transaction history</p>
        </div>
        <div className="hidden sm:flex items-center gap-4 bg-primary/10 px-6 py-3 rounded-2xl border border-primary/20">
          <Wallet className="h-6 w-6 text-primary" />
          <div>
            <div className="text-[10px] text-muted-foreground uppercase font-bold">Invested Value</div>
            <div className="text-xl font-bold">
              ${transactions
                .filter(t => t.status === 'approved')
                .reduce((acc, curr) => acc + (curr.transactionType === 'buy' ? curr.totalAmount : -curr.totalAmount), 0)
                .toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-6 rounded-2xl border border-border/50 text-center col-span-1">
          <div className="text-muted-foreground text-sm mb-1 uppercase tracking-wider font-medium">Pending Orders</div>
          <div className="text-3xl font-bold text-amber-500">
            {transactions.filter(t => t.status === 'pending').length}
          </div>
        </div>
        <div className="glass p-6 rounded-2xl border border-border/50 text-center col-span-1">
          <div className="text-muted-foreground text-sm mb-1 uppercase tracking-wider font-medium">Approved Trades</div>
          <div className="text-3xl font-bold text-green-500">
            {transactions.filter(t => t.status === 'approved').length}
          </div>
        </div>
        <div className="glass p-6 rounded-2xl border border-border/50 text-center col-span-1">
          <div className="text-muted-foreground text-sm mb-1 uppercase tracking-wider font-medium">Total Volume</div>
          <div className="text-3xl font-bold text-primary">
            {transactions.length}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            Recent Activity
          </h2>
          <button
            onClick={handleExport}
            disabled={exporting || transactions.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-muted hover:bg-accent text-sm font-semibold rounded-lg transition-colors disabled:opacity-50"
          >
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
            Export to CSV
          </button>
        </div>
        <TransactionTable transactions={transactions} />
      </div>
    </div>
  );
};

export default UserPanelPage;
