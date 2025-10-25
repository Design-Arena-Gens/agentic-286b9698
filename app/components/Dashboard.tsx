'use client';

import { useState, useEffect } from 'react';
import { Upload, Activity, TrendingUp, DollarSign, Brain, LogOut, AlertCircle } from 'lucide-react';
import PositionCard from './PositionCard';
import StatsCard from './StatsCard';
import AnalysisPanel from './AnalysisPanel';

interface DashboardProps {
  token: string;
  user: any;
  onLogout: () => void;
}

export default function Dashboard({ token, user, onLogout }: DashboardProps) {
  const [stats, setStats] = useState<any>(null);
  const [positions, setPositions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const fetchPositions = async () => {
    try {
      const response = await fetch('/api/positions', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setPositions(data.positions);
      }
    } catch (error) {
      console.error('Failed to fetch positions:', error);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchPositions();
    const interval = setInterval(() => {
      fetchStats();
      fetchPositions();
    }, 10000);
    return () => clearInterval(interval);
  }, [token]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedImage(file);
    }
  };

  const handleAnalyze = async () => {
    if (!uploadedImage) return;

    setLoading(true);
    setAnalysisResult(null);

    try {
      const formData = new FormData();
      formData.append('image', uploadedImage);
      formData.append('sessionId', `session_${Date.now()}`);
      formData.append('symbol', 'ES');
      formData.append('autoExecute', 'false');

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await response.json();
      if (data.success) {
        setAnalysisResult(data);
        fetchStats();
        fetchPositions();
      } else {
        alert(`Analysis failed: ${data.error}`);
      }
    } catch (error) {
      console.error('Analysis error:', error);
      alert('Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const performance = stats?.performance || {};
  const winRate = performance.winRate || 0;
  const totalPnl = performance.totalPnl || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 backdrop-blur-lg border-b border-blue-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Brain className="w-8 h-8 text-blue-400" />
                Trading AI Assistant v2.5
              </h1>
              <p className="text-blue-300 text-sm mt-1">
                {user?.email} • {user?.role} • Real-time Order Flow Analysis
              </p>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Win Rate"
            value={`${winRate.toFixed(1)}%`}
            icon={TrendingUp}
            color="blue"
          />
          <StatsCard
            title="Total PnL"
            value={`$${totalPnl.toFixed(2)}`}
            icon={DollarSign}
            color={totalPnl >= 0 ? 'green' : 'red'}
          />
          <StatsCard
            title="Active Positions"
            value={positions.length.toString()}
            icon={Activity}
            color="purple"
          />
          <StatsCard
            title="Total Trades"
            value={performance.totalTrades || 0}
            icon={Brain}
            color="cyan"
          />
        </div>

        {/* Upload & Analysis Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Upload Panel */}
          <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl shadow-2xl p-6 border border-blue-500/20">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5 text-blue-400" />
              Upload Screenshot
            </h2>

            <div className="space-y-4">
              <div className="border-2 border-dashed border-blue-500/30 rounded-lg p-8 text-center hover:border-blue-500/50 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="cursor-pointer flex flex-col items-center gap-2"
                >
                  <Upload className="w-12 h-12 text-blue-400" />
                  <span className="text-blue-200">
                    {uploadedImage ? uploadedImage.name : 'Click to upload order flow screenshot'}
                  </span>
                  <span className="text-sm text-slate-400">
                    PNG, JPG up to 10MB
                  </span>
                </label>
              </div>

              <button
                onClick={handleAnalyze}
                disabled={!uploadedImage || loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 text-white font-semibold py-3 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Brain className="w-5 h-5" />
                    Analyze Order Flow
                  </>
                )}
              </button>

              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-200">
                    <p className="font-semibold mb-1">AI Analysis Features:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs text-blue-300">
                      <li>Multi-model ensemble (Claude + GPT-4o)</li>
                      <li>Order flow delta analysis</li>
                      <li>Support/resistance detection</li>
                      <li>Long-term trade memory</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Analysis Result */}
          {analysisResult && (
            <AnalysisPanel result={analysisResult} />
          )}
        </div>

        {/* Open Positions */}
        {positions.length > 0 && (
          <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl shadow-2xl p-6 border border-blue-500/20 mb-8">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-400" />
              Open Positions
            </h2>
            <div className="space-y-4">
              {positions.map((position) => (
                <PositionCard key={position.id} position={position} token={token} onClose={fetchPositions} />
              ))}
            </div>
          </div>
        )}

        {/* Recent Trades */}
        {stats?.recentTrades && stats.recentTrades.length > 0 && (
          <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl shadow-2xl p-6 border border-blue-500/20">
            <h2 className="text-xl font-semibold text-white mb-4">Recent Trades</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-400 border-b border-slate-700">
                    <th className="pb-2">Symbol</th>
                    <th className="pb-2">Side</th>
                    <th className="pb-2">Entry</th>
                    <th className="pb-2">Exit</th>
                    <th className="pb-2">PnL</th>
                    <th className="pb-2">%</th>
                    <th className="pb-2">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentTrades.slice(0, 10).map((trade: any) => (
                    <tr key={trade.id} className="border-b border-slate-800 text-slate-300">
                      <td className="py-2">{trade.symbol}</td>
                      <td className={trade.side === 'LONG' ? 'text-green-400' : 'text-red-400'}>
                        {trade.side}
                      </td>
                      <td>{trade.entry.toFixed(2)}</td>
                      <td>{trade.currentPrice.toFixed(2)}</td>
                      <td className={trade.pnl >= 0 ? 'text-green-400' : 'text-red-400'}>
                        ${trade.pnl.toFixed(2)}
                      </td>
                      <td className={trade.pnlPercent >= 0 ? 'text-green-400' : 'text-red-400'}>
                        {trade.pnlPercent.toFixed(2)}%
                      </td>
                      <td className="text-slate-400 text-xs">
                        {new Date(trade.openTime).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
