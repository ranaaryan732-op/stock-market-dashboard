import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import StockCard from '../components/stock/StockCard';
import { Search, Loader2, Bookmark, BarChart3, TrendingUp } from 'lucide-react';

const DashboardPage = () => {
  const { user, refreshUser } = useAuth();
  const [searchSymbol, setSearchSymbol] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [watchlistStocks, setWatchlistStocks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  // Fetch watchlist stocks on load
  useEffect(() => {
    const fetchWatchlistData = async () => {
      if (user?.watchlist && user.watchlist.length > 0) {
        setLoading(true);
        try {
          // In a real app, you'd want a bulk API endpoint
          // Here we fetch each one (or just a subset to be safe)
          const stocks = await Promise.all(
            user.watchlist.slice(0, 6).map(async (symbol) => {
              try {
                const res = await api.get(`/stocks/${symbol}`);
                return res.data.data;
              } catch (err) {
                return null;
              }
            })
          );
          setWatchlistStocks(stocks.filter(s => s !== null));
        } catch (err) {
          console.error("Error fetching watchlist stock data", err);
        } finally {
          setLoading(false);
        }
      } else {
        setWatchlistStocks([]);
      }
    };

    fetchWatchlistData();
  }, [user?.watchlist]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchSymbol) return;

    setSearching(true);
    setError('');
    setSearchResults(null);

    try {
      const res = await api.get(`/stocks/${searchSymbol.toUpperCase()}`);
      setSearchResults(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Stock not found');
    } finally {
      setSearching(false);
    }
  };

  const toggleWatchlist = async (symbol) => {
    try {
      if (user?.watchlist?.includes(symbol)) {
        await api.delete(`/watchlist/${symbol}`);
      } else {
        await api.post('/watchlist', { symbol });
      }
      refreshUser();
    } catch (err) {
      console.error("Error updating watchlist", err);
    }
  };

  return (
    <div className="space-y-10">
      {/* Search Section */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-16 text-center text-white shadow-2xl dark:bg-slate-950">
        <div className="relative z-10 max-w-2xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">
            Track Your Favorite <span className="text-primary italic">Stocks</span>
          </h1>
          <p className="text-slate-400 mb-10 text-lg">
            Get real-time market data and insights for over 10,000+ stocks worldwide.
          </p>
          
          <form onSubmit={handleSearch} className="relative max-w-md mx-auto">
            <input
              type="text"
              placeholder="Search by symbol (e.g. AAPL, TSLA)"
              className="w-full bg-white/10 border-white/20 text-white rounded-full py-4 px-12 focus:bg-white/20 transition-all outline-none focus:ring-2 focus:ring-primary h-14"
              value={searchSymbol}
              onChange={(e) => setSearchSymbol(e.target.value)}
            />
            <Search className="absolute left-4 top-4 h-6 w-6 text-slate-400" />
            <button 
              type="submit"
              disabled={searching}
              className="absolute right-2 top-2 bg-primary text-white rounded-full px-6 py-2 font-semibold hover:bg-primary/90 transition-colors h-10 disabled:opacity-50"
            >
              {searching ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Search'}
            </button>
          </form>

          {error && <p className="text-red-400 mt-4 text-sm font-medium">{error}</p>}
        </div>
        
        {/* Background blobs for aesthetic */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-primary/20 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl opacity-50"></div>
      </section>

      {/* Search Result Section */}
      {searchResults && (
        <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-primary" />
            Search Result
          </h2>
          <div className="max-w-md">
            <StockCard 
              stock={searchResults} 
              isWatchlisted={user?.watchlist?.includes(searchResults.symbol)}
              onToggleWatchlist={toggleWatchlist}
            />
          </div>
        </section>
      )}

      {/* Watchlist Section */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold flex items-center gap-2 text-foreground">
            <Bookmark className="h-6 w-6 text-primary fill-current" />
            My Watchlist
          </h2>
          {user?.watchlist?.length > 0 && (
            <span className="text-sm text-muted-foreground font-medium bg-muted px-3 py-1 rounded-full">
              {user.watchlist.length} pinned
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-muted/30 rounded-2xl border-2 border-dashed border-border/50">
            <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground font-medium animate-pulse">Loading market data...</p>
          </div>
        ) : watchlistStocks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {watchlistStocks.map((stock) => (
              <StockCard 
                key={stock.symbol} 
                stock={stock} 
                isWatchlisted={true}
                onToggleWatchlist={toggleWatchlist}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 bg-muted/30 rounded-2xl border-2 border-dashed border-border/50 text-center px-4">
            <div className="bg-primary/10 p-4 rounded-full mb-6">
              <TrendingUp className="h-10 w-10 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No stocks in your watchlist</h3>
            <p className="text-muted-foreground max-w-sm mb-8">
              Start by searching for a stock symbol like AAPL or TSLA and save it to track its performance.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default DashboardPage;
