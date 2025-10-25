import { Brain, TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from 'lucide-react';

interface AnalysisPanelProps {
  result: any;
}

export default function AnalysisPanel({ result }: AnalysisPanelProps) {
  const signal = result.signal;

  const actionColors = {
    BUY: 'bg-green-500/20 border-green-500/50 text-green-400',
    SELL: 'bg-red-500/20 border-red-500/50 text-red-400',
    HOLD: 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400',
    CLOSE: 'bg-blue-500/20 border-blue-500/50 text-blue-400',
  };

  const riskColors = {
    LOW: 'text-green-400',
    MEDIUM: 'text-yellow-400',
    HIGH: 'text-red-400',
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl shadow-2xl p-6 border border-blue-500/20">
      <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
        <Brain className="w-5 h-5 text-blue-400" />
        AI Analysis Result
      </h2>

      <div className="space-y-4">
        {/* Signal Action */}
        <div className={`rounded-lg p-4 border ${actionColors[signal.action as keyof typeof actionColors]}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              {signal.action === 'BUY' && <TrendingUp className="w-6 h-6" />}
              {signal.action === 'SELL' && <TrendingDown className="w-6 h-6" />}
              {signal.action === 'HOLD' && <AlertTriangle className="w-6 h-6" />}
              <span className="text-2xl font-bold">{signal.action}</span>
            </div>
            <div className="text-right">
              <p className="text-xs opacity-70">Confidence</p>
              <p className="text-2xl font-bold">{signal.confidence}%</p>
            </div>
          </div>
        </div>

        {/* Price Levels */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700">
            <p className="text-slate-400 text-xs mb-1">Entry</p>
            <p className="text-white font-bold text-lg">{signal.entry.toFixed(2)}</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3 border border-red-500/30">
            <p className="text-red-400 text-xs mb-1">Stop Loss</p>
            <p className="text-white font-bold text-lg">{signal.stopLoss.toFixed(2)}</p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3 border border-green-500/30">
            <p className="text-green-400 text-xs mb-1">Take Profit</p>
            <p className="text-white font-bold text-lg">{signal.takeProfit.toFixed(2)}</p>
          </div>
        </div>

        {/* Risk Level */}
        <div className="flex items-center justify-between bg-slate-900/50 rounded-lg p-3 border border-slate-700">
          <span className="text-slate-400 text-sm">Risk Level</span>
          <span className={`font-semibold ${riskColors[signal.riskLevel as keyof typeof riskColors]}`}>
            {signal.riskLevel}
          </span>
        </div>

        {/* Reasoning */}
        <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
          <p className="text-slate-400 text-xs font-semibold mb-2">Analysis Reasoning</p>
          <p className="text-slate-300 text-sm leading-relaxed">{signal.reasoning}</p>
        </div>

        {/* Key Factors */}
        {signal.keyFactors && signal.keyFactors.length > 0 && (
          <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
            <p className="text-slate-400 text-xs font-semibold mb-3">Key Factors</p>
            <ul className="space-y-2">
              {signal.keyFactors.map((factor: string, idx: number) => (
                <li key={idx} className="flex items-start gap-2 text-slate-300 text-sm">
                  <CheckCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                  {factor}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Session Info */}
        <div className="text-xs text-slate-500 text-center pt-2 border-t border-slate-800">
          Session: {result.sessionId} • {new Date(signal.timestamp).toLocaleString()}
        </div>
      </div>
    </div>
  );
}
