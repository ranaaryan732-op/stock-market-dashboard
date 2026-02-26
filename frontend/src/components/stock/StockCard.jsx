import { TrendingUp, TrendingDown, ArrowUpRight, Bookmark, BookmarkPlus, BookmarkMinus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const StockCard = ({ stock, isWatchlisted, onToggleWatchlist }) => {
  const isPositive = stock.change >= 0;

  return (
    <div className="glass rounded-xl p-6 hover:shadow-2xl transition-all duration-300 group border border-border/50">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-2xl font-bold tracking-tight group-hover:text-primary transition-colors">
            {stock.symbol}
          </h3>
          <p className="text-sm text-muted-foreground">Market Open</p>
        </div>
        <button
          onClick={(e) => {
            e.preventDefault();
            onToggleWatchlist(stock.symbol);
          }}
          className={twMerge(
            "p-2 rounded-lg transition-colors",
            isWatchlisted ? "bg-primary/10 text-primary hover:bg-primary/20" : "bg-muted text-muted-foreground hover:bg-accent"
          )}
        >
          {isWatchlisted ? <BookmarkMinus className="h-5 w-5" /> : <BookmarkPlus className="h-5 w-5" />}
        </button>
      </div>

      <div className="flex items-end justify-between mb-4">
        <div>
          <div className="text-3xl font-bold">
            ${stock.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className={clsx(
            "flex items-center text-sm font-medium mt-1",
            isPositive ? "text-green-500" : "text-red-500"
          )}>
            {isPositive ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
            {isPositive ? '+' : ''}{stock.change.toFixed(2)} ({stock.changePercent})
          </div>
        </div>
        <Link 
          to={`/stock/${stock.symbol}`}
          className="p-2 rounded-full bg-primary/10 text-primary opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ArrowUpRight className="h-5 w-5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50 text-sm">
        <div>
          <span className="text-muted-foreground block mb-1">High</span>
          <span className="font-semibold">${stock.high.toFixed(2)}</span>
        </div>
        <div>
          <span className="text-muted-foreground block mb-1">Low</span>
          <span className="font-semibold">${stock.low.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

export default StockCard;
