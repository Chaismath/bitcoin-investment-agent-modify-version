import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchMarketSummary,
  fetchTechnicalIndicators,
  fetchOnchainMetrics,
  fetchMacroIndicators,
  setSelectedCurrency,
  setSelectedCoin,
  updateLivePrice,
  fetchChartData
} from '../store/slices/bitcoinSlice';
import PriceChart from './PriceChart';
import StrategyEngine from './StrategyEngine';
import io from 'socket.io-client';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  const {
    marketSummary,
    marketSummaryLoading,
    technicalIndicators,
    technicalIndicatorsLoading,
    onchainMetrics,
    onchainMetricsLoading,
    macroIndicators,
    macroIndicatorsLoading,
    selectedCurrency,
    selectedCoin,
    selectedTimeframe
  } = useSelector(state => state.bitcoin);

  // Initialize WebSocket connection
  useEffect(() => {
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to server');
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from server');
    });

    newSocket.on('price_update', (data) => {
      console.log('Received price update:', data);
      dispatch(updateLivePrice(data));
    });

    newSocket.on('prediction_update', (data) => {
      console.log('Received prediction update:', data);
      // Handle real-time prediction updates here
    });

    newSocket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  // Fetch initial data and re-fetch on coin, currency or timeframe change
  useEffect(() => {
    dispatch(fetchMarketSummary({ currency: selectedCurrency, coin: selectedCoin }));
    dispatch(fetchTechnicalIndicators({ currency: selectedCurrency, coin: selectedCoin }));
    dispatch(fetchOnchainMetrics());
    dispatch(fetchMacroIndicators());
    dispatch(fetchChartData({
      days: selectedTimeframe.replace('d', ''),
      currency: selectedCurrency,
      coin: selectedCoin
    }));
  }, [dispatch, selectedCurrency, selectedCoin, selectedTimeframe]);

  const handleCurrencyChange = (e) => {
    dispatch(setSelectedCurrency(e.target.value));
  };

  const handleCoinChange = (e) => {
    dispatch(setSelectedCoin(e.target.value));
  };


  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: selectedCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const formatPercentage = (value) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const getRSIColor = (rsi) => {
    if (rsi < 30) return 'text-green-600';
    if (rsi > 70) return 'text-red-600';
    return 'text-yellow-600';
  };

  const getRSILabel = (rsi) => {
    if (rsi < 30) return 'Oversold';
    if (rsi > 70) return 'Overbought';
    return 'Neutral';
  };

  return (
    <div className="min-h-screen" style={{ color: '#e2e8f0' }}>
      {/* Header */}
      <header style={{ background: 'rgba(10,10,30,0.7)', backdropFilter: 'blur(18px)', borderBottom: '1px solid rgba(139,92,246,0.3)', boxShadow: '0 4px 24px rgba(0,0,0,0.4)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 800, background: 'linear-gradient(90deg,#a78bfa,#38bdf8,#34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', textTransform: 'capitalize' }}>{selectedCoin} Investment Agent</h1>
              <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>AI-Powered {selectedCoin.charAt(0).toUpperCase() + selectedCoin.slice(1)} Investment Analysis &amp; Strategy</p>
            </div>
            <div className="flex items-center space-x-6">
              {/* Coin Selector */}
              <div className="flex items-center space-x-2">
                <label htmlFor="coin-select" style={{ color: '#94a3b8', fontSize: '0.85rem', fontWeight: 500 }}>Coin:</label>
                <select
                  id="coin-select"
                  value={selectedCoin}
                  onChange={handleCoinChange}
                  style={{ background: 'rgba(30,30,60,0.8)', color: '#e2e8f0', border: '1px solid rgba(139,92,246,0.4)', borderRadius: '0.5rem', padding: '0.25rem 0.5rem', outline: 'none' }}
                >
                  <option value="bitcoin">Bitcoin (BTC)</option>
                  <option value="ethereum">Ethereum (ETH)</option>
                  <option value="tether">Tether (USDT)</option>
                  <option value="bnb">BNB (BNB)</option>
                  <option value="xrp">XRP (XRP)</option>
                </select>
              </div>

              {/* Currency Selector */}
              <div className="flex items-center space-x-2">
                <label htmlFor="currency-select" style={{ color: '#94a3b8', fontSize: '0.85rem', fontWeight: 500 }}>Currency:</label>
                <select
                  id="currency-select"
                  value={selectedCurrency}
                  onChange={handleCurrencyChange}
                  style={{ background: 'rgba(30,30,60,0.8)', color: '#e2e8f0', border: '1px solid rgba(139,92,246,0.4)', borderRadius: '0.5rem', padding: '0.25rem 0.5rem', outline: 'none' }}
                >
                  <option value="USD">USD ($)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>

              <div className={`flex items-center space-x-2 ${isConnected ? 'text-green-400' : 'text-red-400'}`}>
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-500'}`} style={isConnected ? { boxShadow: '0 0 8px #34d399' } : {}}></div>
                <span className="text-sm font-medium">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>

            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Market Summary */}
        {marketSummary && marketSummary.success && (
          <div className="card mb-8">
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#a78bfa', marginBottom: '1rem' }}>Market Summary</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.3rem' }}>Current Price</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ffffff' }} className="flex items-center justify-center">
                  {formatCurrency(marketSummary.current_price)}
                  {marketSummary.isLive && (
                    <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium animate-pulse" style={{ background: 'rgba(239,68,68,0.2)', color: '#f87171' }}>
                      LIVE
                    </span>
                  )}
                </p>
              </div>
              <div className="text-center">
                <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.3rem' }}>24h Change</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 700, color: marketSummary.price_change_24h >= 0 ? '#34d399' : '#f87171' }}>
                  {formatPercentage(marketSummary.price_change_24h)}
                </p>
              </div>
              <div className="text-center">
                <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.3rem' }}>24h Volume</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ffffff' }}>
                  {new Intl.NumberFormat().format(marketSummary.volume_24h)}
                </p>
              </div>
              <div className="text-center">
                <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.3rem' }}>Market Cap (Est.)</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ffffff' }}>
                  {formatCurrency(marketSummary.market_cap_estimate)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Technical Indicators */}
        {technicalIndicators && technicalIndicators.success && (
          <div className="card mb-8">
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#38bdf8', marginBottom: '1rem' }}>Technical Indicators</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h3 style={{ color: '#a78bfa', fontWeight: 600, marginBottom: '0.5rem' }}>Momentum</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span style={{ color: '#94a3b8' }}>RSI (14):</span>
                    <span className={`font-semibold ${getRSIColor(technicalIndicators.indicators.rsi_14)}`}>
                      {technicalIndicators.indicators.rsi_14.toFixed(2)} ({getRSILabel(technicalIndicators.indicators.rsi_14)})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: '#94a3b8' }}>MACD:</span>
                    <span style={{ fontWeight: 600, color: '#e2e8f0' }}>
                      {technicalIndicators.indicators.macd.toFixed(4)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: '#94a3b8' }}>MACD Signal:</span>
                    <span style={{ fontWeight: 600, color: '#e2e8f0' }}>
                      {technicalIndicators.indicators.macd_signal.toFixed(4)}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 style={{ color: '#a78bfa', fontWeight: 600, marginBottom: '0.5rem' }}>Moving Averages</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span style={{ color: '#94a3b8' }}>SMA 50:</span>
                    <span style={{ fontWeight: 600, color: '#e2e8f0' }}>
                      {formatCurrency(technicalIndicators.indicators.sma_50)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: '#94a3b8' }}>SMA 200:</span>
                    <span style={{ fontWeight: 600, color: '#e2e8f0' }}>
                      {formatCurrency(technicalIndicators.indicators.sma_200)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: '#94a3b8' }}>Golden Cross:</span>
                    <span style={{ fontWeight: 600, color: technicalIndicators.patterns.golden_cross ? '#34d399' : '#94a3b8' }}>
                      {technicalIndicators.patterns.golden_cross ? 'Yes' : 'No'}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 style={{ color: '#a78bfa', fontWeight: 600, marginBottom: '0.5rem' }}>Bollinger Bands</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span style={{ color: '#94a3b8' }}>Upper:</span>
                    <span style={{ fontWeight: 600, color: '#e2e8f0' }}>
                      {formatCurrency(technicalIndicators.indicators.bb_upper)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: '#94a3b8' }}>Lower:</span>
                    <span style={{ fontWeight: 600, color: '#e2e8f0' }}>
                      {formatCurrency(technicalIndicators.indicators.bb_lower)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: '#94a3b8' }}>Position:</span>
                    <span style={{ fontWeight: 600, color: '#e2e8f0' }}>
                      {(technicalIndicators.indicators.bb_position * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* On-chain Metrics */}
        {onchainMetrics && onchainMetrics.success && (
          <div className="card mb-8">
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#34d399', marginBottom: '1rem' }}>On-chain Metrics</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.3rem' }}>MVRV Ratio</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ffffff' }}>
                  {onchainMetrics.summary.mvrv_ratio.toFixed(2)}
                </p>
                <p style={{ color: '#64748b', fontSize: '0.75rem' }}>
                  {onchainMetrics.summary.mvrv_ratio < 1 ? 'Undervalued' :
                    onchainMetrics.summary.mvrv_ratio > 3 ? 'Overvalued' : 'Fair Value'}
                </p>
              </div>
              <div className="text-center">
                <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.3rem' }}>Puell Multiple</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ffffff' }}>
                  {onchainMetrics.summary.puell_multiple.toFixed(2)}
                </p>
              </div>
              <div className="text-center">
                <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.3rem' }}>SOPR</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ffffff' }}>
                  {onchainMetrics.summary.sopr.toFixed(3)}
                </p>
                <p style={{ color: '#64748b', fontSize: '0.75rem' }}>
                  {onchainMetrics.summary.sopr > 1 ? 'Profitable Selling' : 'Unprofitable Selling'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Price Chart */}
          <div className="lg:col-span-1">
            <PriceChart />
          </div>

          {/* Strategy Engine */}
          <div className="lg:col-span-1">
            <StrategyEngine />
          </div>
        </div>

        {/* Macro Indicators */}
        {macroIndicators && macroIndicators.success && (
          <div className="card mt-8">
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fbbf24', marginBottom: '1rem' }}>Macroeconomic Indicators</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {Object.entries(macroIndicators.indicators).map(([indicator, data]) => (
                <div key={indicator} className="text-center">
                  <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.3rem' }}>{indicator.replace('macro_', '').toUpperCase()}</p>
                  <p style={{ fontSize: '1.3rem', fontWeight: 700, color: '#ffffff' }}>
                    {data.length > 0 ? data[data.length - 1].value.toFixed(2) : 'N/A'}
                  </p>
                  <p style={{ color: '#64748b', fontSize: '0.75rem' }}>
                    {data.length > 0 ? new Date(data[data.length - 1].time).toLocaleDateString() : ''}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid rgba(139,92,246,0.2)', marginTop: '3rem', background: 'rgba(10,10,30,0.5)', backdropFilter: 'blur(10px)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center" style={{ color: '#64748b' }}>
            <p>&copy; 2024 Bitcoin Investment Agent. AI-Powered Investment Analysis.</p>
            <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
              This tool is for educational purposes only. Not financial advice.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
