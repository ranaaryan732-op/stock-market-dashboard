import { 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Clock, 
  CheckCircle2, 
  XCircle,
  MoreVertical
} from 'lucide-react';
import { twMerge } from 'tailwind-merge';

const TransactionTable = ({ transactions, isAdmin = false, onAction = null }) => {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="text-center py-12 bg-muted/20 rounded-xl border-2 border-dashed border-border/50">
        <p className="text-muted-foreground">No transactions found.</p>
      </div>
    );
  }

  const getStatusStyle = (status) => {
    switch (status) {
      case 'approved': return "bg-green-500/10 text-green-500 border-green-500/20";
      case 'rejected': return "bg-red-500/10 text-red-500 border-red-500/20";
      default: return "bg-amber-500/10 text-amber-500 border-amber-500/20";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return <CheckCircle2 className="h-4 w-4" />;
      case 'rejected': return <XCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-border/50">
      <table className="w-full text-sm text-left">
        <thead className="bg-muted text-muted-foreground uppercase text-[10px] tracking-widest font-bold">
          <tr>
            <th className="px-6 py-4">Asset</th>
            <th className="px-6 py-4">Type</th>
            {isAdmin && <th className="px-6 py-4">User</th>}
            <th className="px-6 py-4">Quantity</th>
            <th className="px-6 py-4">Execution Price</th>
            <th className="px-6 py-4">Total</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Date</th>
            {isAdmin && <th className="px-6 py-4 text-right">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {transactions.map((t) => (
            <tr key={t._id} className="hover:bg-accent/30 transition-colors">
              <td className="px-6 py-4 font-bold">{t.symbol}</td>
              <td className="px-6 py-4">
                <div className={twMerge(
                  "flex items-center gap-1.5 font-medium",
                  t.transactionType === 'buy' ? "text-primary" : "text-red-500"
                )}>
                  {t.transactionType === 'buy' ? <ArrowUpCircle className="h-4 w-4" /> : <ArrowDownCircle className="h-4 w-4" />}
                  <span className="capitalize">{t.transactionType}</span>
                </div>
              </td>
              {isAdmin && (
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-medium">{t.user?.username}</span>
                    <span className="text-[10px] text-muted-foreground">{t.user?.email}</span>
                  </div>
                </td>
              )}
              <td className="px-6 py-4 font-medium">{t.quantity}</td>
              <td className="px-6 py-4 text-muted-foreground">${t.priceAtTransaction.toFixed(2)}</td>
              <td className="px-6 py-4 font-bold">${t.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
              <td className="px-6 py-4">
                <div className={twMerge(
                  "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase",
                  getStatusStyle(t.status)
                )}>
                  {getStatusIcon(t.status)}
                  {t.status}
                </div>
              </td>
              <td className="px-6 py-4 text-muted-foreground">
                {new Date(t.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: '2-digit' })}
              </td>
              {isAdmin && (
                <td className="px-6 py-4 text-right">
                  {t.status === 'pending' ? (
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => onAction(t._id, 'approved')}
                        className="px-3 py-1 bg-green-500 text-white rounded text-[10px] font-bold uppercase hover:bg-green-600 transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => onAction(t._id, 'rejected')}
                        className="px-3 py-1 bg-red-500 text-white rounded text-[10px] font-bold uppercase hover:bg-red-600 transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <span className="text-muted-foreground italic text-xs">Processed</span>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionTable;
