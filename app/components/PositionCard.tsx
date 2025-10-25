import { TrendingUp, TrendingDown, X } from 'lucide-react';

interface PositionCardProps {
  position: any;
  token: string;
  onClose: () => void;
}

export default function PositionCard({ position, token, onClose }: PositionCardProps) {
  const isProfit = position.pnl >= 0;

  const handleClose = async () => {
    if (!confirm(`Close ${position.side} position for ${position.symbol}?`)) return;

    try {
      const response = await fetch(
        `/api/positions?id=${position.id}&exitPrice=${position.currentPrice}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await response.json();
      if (data.success) {
        onClose();
      } else {
        alert(`Failed to close: ${data.message}`);
      }
    } catch (error) {
      alert('Failed to close position');
    }
  };

  return (
    <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700 hover:border-blue-500/30 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {position.side === 'LONG' ? (
            <TrendingUp className="w-6 h-6 text-green-400" />
          ) : (
            <TrendingDown className="w-6 h-6 text-red-400" />
          )}
          <div>
            <div className="flex items-center gap-2">
              <span className="text-white font-semibold text-lg">{position.symbol}</span>
              <span
                className={`px-2 py-0.5 rounded text-xs font-semibold ${
                  position.side === 'LONG'
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-red-500/20 text-red-400'
                }`}
              >
                {position.side}
              </span>
            </div>
            <p className="text-slate-400 text-xs">Size: {position.size}</p>
          </div>
        </div>
        <button
          onClick={handleClose}
          className="p-1 hover:bg-red-500/20 rounded transition-colors"
        >
          <X className="w-5 h-5 text-red-400" />
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4 text-sm">
        <div>
          <p className="text-slate-400 text-xs mb-1">Entry</p>
          <p className="text-white font-semibold">{position.entry.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-slate-400 text-xs mb-1">Current</p>
          <p className="text-white font-semibold">{position.currentPrice.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-slate-400 text-xs mb-1">PnL</p>
          <p className={`font-semibold ${isProfit ? 'text-green-400' : 'text-red-400'}`}>
            ${position.pnl.toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-slate-400 text-xs mb-1">%</p>
          <p className={`font-semibold ${isProfit ? 'text-green-400' : 'text-red-400'}`}>
            {position.pnlPercent.toFixed(2)}%
          </p>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-800 grid grid-cols-2 gap-4 text-xs">
        <div>
          <p className="text-slate-400">Stop Loss</p>
          <p className="text-red-400 font-medium">{position.stopLoss.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-slate-400">Take Profit</p>
          <p className="text-green-400 font-medium">{position.takeProfit.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}
