import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { generatePrediction, setSelectedInvestmentAmount, setSelectedDaysAhead, clearPrediction } from '../store/slices/bitcoinSlice';

const StrategyEngine = () => {
  const dispatch = useDispatch();
  const {
    prediction,
    predictionLoading,
    predictionError,
    selectedInvestmentAmount,
    selectedDaysAhead,
    selectedCurrency,
    selectedCoin
  } = useSelector(state => state.bitcoin);

  const [investmentAmount, setInvestmentAmount] = useState(selectedInvestmentAmount);
  const [daysAhead, setDaysAhead] = useState(selectedDaysAhead);

  const handleSubmit = (e) => {
    e.preventDefault(); 
    dispatch(setSelectedInvestmentAmount(investmentAmount));
    dispatch(setSelectedDaysAhead(daysAhead));
    dispatch(generatePrediction({
      investment_amount: parseFloat(investmentAmount),
      days_ahead: parseInt(daysAhead),
      currency: selectedCurrency,
      coin: selectedCoin
    }));
  };

  const handleClear = () => {
    dispatch(clearPrediction());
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

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'Low': return 'text-green-600';
      case 'Medium': return 'text-yellow-600';
      case 'High': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="card">
      <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#f59e0b', marginBottom: '1.5rem' }}>Investment Strategy Engine</h2>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.5rem' }}>
              Investment Amount ({selectedCurrency})
            </label>
            <input
              type="number"
              value={investmentAmount}
              onChange={(e) => setInvestmentAmount(e.target.value)}
              min="1"
              step="0.01"
              style={{ width: '100%', padding: '0.5rem 0.75rem', background: 'rgba(30,30,60,0.8)', color: '#e2e8f0', border: '1px solid rgba(139,92,246,0.4)', borderRadius: '0.5rem', outline: 'none', boxSizing: 'border-box' }}
              placeholder="Enter investment amount"
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.5rem' }}>
              Time Horizon (Days)
            </label>
            <select
              value={daysAhead}
              onChange={(e) => setDaysAhead(e.target.value)}
              style={{ width: '100%', padding: '0.5rem 0.75rem', background: 'rgba(30,30,60,0.8)', color: '#e2e8f0', border: '1px solid rgba(139,92,246,0.4)', borderRadius: '0.5rem', outline: 'none' }}
            >
              <option value="7">7 days</option>
              <option value="14">14 days</option>
              <option value="30">30 days</option>
              <option value="60">60 days</option>
              <option value="90">90 days</option>
              <option value="180">180 days</option>
              <option value="365">365 days</option>
            </select>
          </div>
        </div>

        <div className="flex space-x-4">
          <button
            type="submit"
            disabled={predictionLoading}
            style={{ background: predictionLoading ? 'rgba(139,92,246,0.4)' : 'linear-gradient(90deg,#7c3aed,#2563eb)', color: '#fff', padding: '0.5rem 1.5rem', borderRadius: '0.5rem', border: 'none', fontWeight: 600, cursor: predictionLoading ? 'not-allowed' : 'pointer', opacity: predictionLoading ? 0.7 : 1, transition: 'all 0.2s' }}
          >
            {predictionLoading ? 'Analyzing...' : 'Generate Strategy'}
          </button>
          <button
            type="button"
            onClick={handleClear}
            style={{ background: 'rgba(100,116,139,0.3)', color: '#94a3b8', padding: '0.5rem 1.5rem', borderRadius: '0.5rem', border: '1px solid rgba(100,116,139,0.4)', fontWeight: 600, cursor: 'pointer' }}
          >
            Clear
          </button>
        </div>
      </form>

      {/* Error Display */}
      {predictionError && (
        <div style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', color: '#f87171', padding: '0.75rem 1rem', borderRadius: '0.5rem', marginBottom: '1.5rem' }}>
          <strong>Error:</strong> {predictionError}
        </div>
      )}

      {/* Loading State */}
      {predictionLoading && (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8" style={{ border: '3px solid rgba(139,92,246,0.2)', borderTopColor: '#a78bfa' }}></div>
          <span className="ml-2" style={{ color: '#94a3b8' }}>Generating prediction...</span>
        </div>
      )}

      {/* Prediction Results */}
      {prediction && prediction.success && (
        <div className="space-y-6">
          {/* Price Prediction */}
          <div style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '0.75rem', padding: '1rem' }}>
            <h3 style={{ color: '#a78bfa', fontWeight: 600, marginBottom: '0.75rem' }}>Price Prediction</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <h2 style={{ fontWeight: 700, color: '#e2e8f0', textTransform: 'capitalize', fontSize: '1rem' }}>{selectedCoin} Investment Strategy</h2>
                <p style={{ color: '#64748b', fontSize: '0.75rem' }}>Powered by coin_tactix AI Strategy Engine</p>
              </div>
              <div className="text-center">
                <span style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 500, textTransform: 'capitalize' }}>Target {selectedCoin} Price</span>
                <p style={{ fontSize: '1.3rem', fontWeight: 700, color: '#38bdf8' }}>
                  {formatCurrency(prediction.predictions.final_prediction)}
                </p>
              </div>
              <div className="text-center">
                <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.25rem' }}>Price Change</p>
                <p style={{ fontSize: '1.3rem', fontWeight: 700, color: prediction.predictions.price_change_percent >= 0 ? '#34d399' : '#f87171' }}>
                  {formatPercentage(prediction.predictions.price_change_percent)}
                </p>
              </div>
            </div>
          </div>

          {/* Investment Analysis */}
          <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '0.75rem', padding: '1rem' }}>
            <h3 style={{ color: '#34d399', fontWeight: 600, marginBottom: '0.75rem' }}>Investment Analysis</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.2rem' }}>Investment Amount</p>
                <p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#e2e8f0' }}>
                  {formatCurrency(prediction.investment_analysis.current_value)}
                </p>
              </div>
              <div>
                <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.2rem' }}>Predicted Value</p>
                <p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#e2e8f0' }}>
                  {formatCurrency(prediction.investment_analysis.predicted_value)}
                </p>
              </div>
              <div>
                <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.2rem' }}>Profit/Loss</p>
                <p style={{ fontSize: '1.1rem', fontWeight: 600, color: prediction.investment_analysis.profit_loss >= 0 ? '#34d399' : '#f87171' }}>
                  {formatCurrency(prediction.investment_analysis.profit_loss)}
                </p>
              </div>
              <div>
                <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.2rem' }}>Return Percentage</p>
                <p style={{ fontSize: '1.1rem', fontWeight: 600, color: prediction.investment_analysis.profit_loss_percent >= 0 ? '#34d399' : '#f87171' }}>
                  {formatPercentage(prediction.investment_analysis.profit_loss_percent)}
                </p>
              </div>
            </div>
          </div>

          {/* Risk and Confidence */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '0.75rem', padding: '1rem', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)' }}>
              <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.4rem' }}>Confidence Score</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700, color: prediction.confidence_score >= 0.8 ? '#34d399' : prediction.confidence_score >= 0.6 ? '#fbbf24' : '#f87171' }}>
                {(prediction.confidence_score * 100).toFixed(1)}%
              </p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '0.75rem', padding: '1rem', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)' }}>
              <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.4rem' }}>Risk Level</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700, color: prediction.investment_analysis.risk_level === 'Low' ? '#34d399' : prediction.investment_analysis.risk_level === 'Medium' ? '#fbbf24' : '#f87171' }}>
                {prediction.investment_analysis.risk_level}
              </p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '0.75rem', padding: '1rem', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)' }}>
              <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.4rem' }}>Volatility</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#e2e8f0' }}>
                {(prediction.investment_analysis.volatility * 100).toFixed(1)}%
              </p>
            </div>
          </div>

          {/* Rationale */}
          <div style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '0.75rem', padding: '1rem' }}>
            <h3 style={{ color: '#38bdf8', fontWeight: 600, marginBottom: '0.5rem' }}>Analysis Rationale</h3>
            <p style={{ color: '#cbd5e1' }}>{prediction.rationale}</p>
          </div>

          {/* Daily Predictions */}
          <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '0.75rem', padding: '1rem' }}>
            <h3 style={{ color: '#a78bfa', fontWeight: 600, marginBottom: '0.75rem' }}>Daily Price Predictions</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full table-auto">
                <thead>
                  <tr style={{ background: 'rgba(139,92,246,0.15)' }}>
                    <th style={{ padding: '0.5rem 1rem', textAlign: 'left', color: '#a78bfa', fontWeight: 600 }}>Day</th>
                    <th style={{ padding: '0.5rem 1rem', textAlign: 'left', color: '#a78bfa', fontWeight: 600 }}>Predicted Price</th>
                    <th style={{ padding: '0.5rem 1rem', textAlign: 'left', color: '#a78bfa', fontWeight: 600 }}>Change from Current</th>
                  </tr>
                </thead>
                <tbody>
                  {prediction.predictions.daily_predictions.slice(0, 10).map((dayPred, index) => (
                    <tr key={index} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                      <td style={{ padding: '0.5rem 1rem', color: '#94a3b8' }}>Day {dayPred.day}</td>
                      <td style={{ padding: '0.5rem 1rem', fontWeight: 600, color: '#e2e8f0' }}>
                        {formatCurrency(dayPred.predicted_price)}
                      </td>
                      <td style={{ padding: '0.5rem 1rem', color: ((dayPred.predicted_price - prediction.current_price) / prediction.current_price * 100) >= 0 ? '#34d399' : '#f87171' }}>
                        {formatPercentage(
                          (dayPred.predicted_price - prediction.current_price) / prediction.current_price * 100
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StrategyEngine;
