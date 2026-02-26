import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ChartComponent from '../components/stock/ChartComponent';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { 
  ArrowLeft, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Minus, 
  Loader2, 
  AlertCircle, 
  CheckCircle2,
  Bookmark,
  BookmarkPlus,
  BookmarkMinus,
  ShieldCheck
} from 'lucide-react';

const StockDetailsPage = () => {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  
  const [stock, setStock] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Trading state
  const [qty, setQty] = useState(1);
  const [tradeType, setTradeType] = useState('buy');
  const [submitting, setSubmitting] = useState(false);
  const [tradeSuccess, setTradeSuccess] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const [stockRes, chartRes] = await Promise.all([
          api.get(`/stocks/${symbol}`),
          api.get(`/stocks/${symbol}/chart`)
        ]);
        setStock(stockRes.data.data);
        setChartData(chartRes.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Error fetching stock details');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [symbol]);

  const handleTrade = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setTradeSuccess(false);
    
    try {
      await api.post('/transactions', {
        symbol,
        transactionType: tradeType,
        quantity: qty,
        priceAtTransaction: stock.price
      });
      setTradeSuccess(true);
      setTimeout(() => setTradeSuccess(false), 3000);
    } catch (err) {
      setError('Failed to submit trade request');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleWatchlist = async () => {
    try {
      if (user?.watchlist?.includes(symbol.toUpperCase())) {
        await api.delete(`/watchlist/${symbol}`);
      } else {
        await api.post('/watchlist', { symbol });
      }
      refreshUser();
    } catch (err) {
      console.error("Error updating watchlist", err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground animate-pulse">Analyzing market trends...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto mt-20 text-center">
        <AlertCircle className="h-16 w-16 text-destructive mx-auto mb-6" />
        <h2 className="text-2xl font-bold mb-2">Oops! Something went wrong</h2>
        <p className="text-muted-foreground mb-8">{error}</p>
        <button 
          onClick={() => navigate('/')}
          className="bg-primary text-white px-6 py-2 rounded-lg font-medium"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const isPositive = stock.change >= 0;
  const isWatchlisted = user?.watchlist?.includes(symbol.toUpperCase());

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/')}
            className="p-2 hover:bg-accent rounded-full transition-colors"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-4xl font-bold tracking-tight">{stock.symbol}</h1>
              <span className="bg-muted px-2 py-1 rounded text-xs font-bold text-muted-foreground uppercase">NASD</span>
            </div>
            <p className="text-muted-foreground mt-1">Real-time quote as of today</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-4xl font-bold">${stock.price.toFixed(2)}</div>
            <div className={clsx(
              "flex items-center justify-end text-sm font-bold mt-1",
              isPositive ? "text-green-500" : "text-red-500"
            )}>
              {isPositive ? <Plus className="h-3 w-3 mr-1" /> : <Minus className="h-3 w-3 mr-1" />}
              {Math.abs(stock.change).toFixed(2)} ({stock.changePercent})
            </div>
          </div>
          <button
            onClick={toggleWatchlist}
            className={twMerge(
              "flex items-center gap-2 px-4 py-3 rounded-xl font-medium transition-all shadow-sm",
              isWatchlisted 
                ? "bg-primary text-primary-foreground hover:bg-primary/90" 
                : "bg-muted text-muted-foreground hover:bg-accent"
            )}
          >
            {isWatchlisted ? <BookmarkMinus className="h-5 w-5" /> : <BookmarkPlus className="h-5 w-5" />}
            <span className="hidden sm:inline">{isWatchlisted ? 'Pinned' : 'Watchlist'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart & Stats */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass rounded-2xl p-6 shadow-sm border border-border/50">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Performance (30 Days)
              </h2>
              <div className="flex gap-2">
                 <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded font-bold uppercase tracking-wider">Daily</span>
              </div>
            </div>
            <ChartComponent data={chartData} color={isPositive ? "#22c55e" : "#ef4444"} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
             {[
               { label: 'Previous Close', value: `$${stock.previousClose.toFixed(2)}` },
               { label: "Day's High", value: `$${stock.high.toFixed(2)}` },
               { label: "Day's Low", value: `$${stock.low.toFixed(2)}` },
               { label: "Change ($)", value: `${isPositive ? '+' : ''}${stock.change.toFixed(2)}` }
             ].map((stat) => (
               <div key={stat.label} className="glass p-4 rounded-xl border border-border/50 text-center">
                 <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{stat.label}</div>
                 <div className="text-lg font-bold">{stat.value}</div>
               </div>
             ))}
          </div>
        </div>

        {/* Trading Widget */}
        <div className="space-y-6">
          <div className="glass rounded-2xl p-6 shadow-xl border border-primary/20 sticky top-24">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              Trading Panel
            </h2>

            {tradeSuccess && (
              <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-green-500 flex items-center gap-3 text-sm font-medium animate-in zoom-in duration-300">
                <CheckCircle2 className="h-5 w-5" />
                <span>Trade request submitted. Pending admin approval.</span>
              </div>
            )}

            <form onSubmit={handleTrade} className="space-y-6">
              <div className="flex p-1 bg-muted rounded-lg gap-1">
                <button
                  type="button"
                  onClick={() => setTradeType('buy')}
                  className={twMerge(
                    "flex-1 py-2 text-sm font-bold rounded-md transition-all",
                    tradeType === 'buy' ? "bg-background shadow text-primary" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Buy
                </button>
                <button
                  type="button"
                  onClick={() => setTradeType('sell')}
                  className={twMerge(
                    "flex-1 py-2 text-sm font-bold rounded-md transition-all",
                    tradeType === 'sell' ? "bg-background shadow text-red-500" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Sell
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Quantity</label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="p-2 border rounded-lg hover:bg-accent transition-colors"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
                    className="flex-1 bg-transparent border-b border-border text-center text-xl font-bold focus:outline-none focus:border-primary py-1"
                  />
                  <button
                    type="button"
                    onClick={() => setQty(qty + 1)}
                    className="p-2 border rounded-lg hover:bg-accent transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-border/50">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Market Price</span>
                  <span className="font-medium">${stock.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Estimated Total</span>
                  <span className="text-primary">${(stock.price * qty).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={twMerge(
                  "w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2",
                  tradeType === 'buy' ? "bg-primary text-white hover:bg-primary/90 shadow-primary/20" : "bg-red-500 text-white hover:bg-red-600 shadow-red-500/20"
                )}
              >
                {submitting ? <Loader2 className="h-6 w-6 animate-spin" /> : `Place ${tradeType === 'buy' ? 'Buy' : 'Sell'} Order`}
              </button>
              
              <p className="text-[10px] text-center text-muted-foreground uppercase tracking-widest mt-4">
                Orders are subject to manual reviewer approval
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockDetailsPage;
