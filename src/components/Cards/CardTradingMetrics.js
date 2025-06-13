import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

export default function CardTradingMetrics({ metrics = {} }) {
  const [timeRange, setTimeRange] = useState("24h");

  const formatCurrency = (value) => {
    if (value === null || value === undefined) return "$0.00";
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const formatPercentage = (value) => {
    if (value === null || value === undefined) return "0.00%";
    return `${(value * 100).toFixed(2)}%`;
  };

  const getChangeColor = (value) => {
    if (value > 0) return "text-emerald-500";
    if (value < 0) return "text-red-500";
    return "text-blueGray-500";
  };

  const getChangeIcon = (value) => {
    if (value > 0) return "fas fa-arrow-up";
    if (value < 0) return "fas fa-arrow-down";
    return "fas fa-minus";
  };

  const metricCards = [
    {
      title: "Total P&L",
      value: formatCurrency(metrics.total_pnl || 0),
      change: metrics.pnl_change_24h || 0,
      changeLabel: "vs yesterday",
      icon: "fas fa-chart-line",
      color: (metrics.total_pnl || 0) >= 0 ? "bg-emerald-500" : "bg-red-500"
    },
    {
      title: "Active Positions",
      value: (metrics.active_positions || 0).toString(),
      change: metrics.positions_change || 0,
      changeLabel: "vs last hour",
      icon: "fas fa-coins",
      color: "bg-blue-500"
    },
    {
      title: "Win Rate",
      value: formatPercentage(metrics.win_rate || 0),
      change: metrics.win_rate_change || 0,
      changeLabel: "vs last week",
      icon: "fas fa-target",
      color: "bg-purple-500"
    },
    {
      title: "Daily Volume",
      value: formatCurrency(metrics.daily_volume || 0),
      change: metrics.volume_change || 0,
      changeLabel: "vs yesterday",
      icon: "fas fa-exchange-alt",
      color: "bg-orange-500"
    }
  ];

  const detailedMetrics = [
    { label: "Total Trades", value: metrics.total_trades || 0, format: "number" },
    { label: "Winning Trades", value: metrics.winning_trades || 0, format: "number" },
    { label: "Losing Trades", value: metrics.losing_trades || 0, format: "number" },
    { label: "Average Trade", value: metrics.avg_trade || 0, format: "currency" },
    { label: "Best Trade", value: metrics.best_trade || 0, format: "currency" },
    { label: "Worst Trade", value: metrics.worst_trade || 0, format: "currency" },
    { label: "Sharpe Ratio", value: metrics.sharpe_ratio || 0, format: "decimal" },
    { label: "Max Drawdown", value: metrics.max_drawdown || 0, format: "percentage" },
  ];

  const formatValue = (value, format) => {
    switch (format) {
      case "currency":
        return formatCurrency(value);
      case "percentage":
        return formatPercentage(value);
      case "decimal":
        return value.toFixed(2);
      default:
        return value.toString();
    }
  };

  return (
    <>
      <div className="relative flex flex-col min-w-0 break-words bg-white w-full mb-6 shadow-lg rounded">
        <div className="rounded-t mb-0 px-4 py-3 border-0">
          <div className="flex flex-wrap items-center">
            <div className="relative w-full px-4 max-w-full flex-grow flex-1">
              <h3 className="font-semibold text-base text-blueGray-700">
                Trading Metrics
              </h3>
            </div>
            <div className="relative w-full px-4 max-w-full flex-grow flex-1 text-right">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="text-xs font-semibold inline-block py-1 px-2 rounded border border-blueGray-200 bg-white text-blueGray-600"
              >
                <option value="1h">Last Hour</option>
                <option value="24h">Last 24H</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Metrics Cards */}
        <div className="px-4 pb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {metricCards.map((metric, index) => (
              <div key={index} className="bg-white rounded-lg shadow border border-blueGray-100 p-4">
                <div className="flex items-center">
                  <div className={`inline-flex items-center justify-center w-12 h-12 ${metric.color} rounded-lg text-white mr-4`}>
                    <i className={`${metric.icon} text-lg`}></i>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-blueGray-500 mb-1">
                      {metric.title}
                    </div>
                    <div className="text-2xl font-bold text-blueGray-700">
                      {metric.value}
                    </div>
                    <div className={`text-xs ${getChangeColor(metric.change)} flex items-center mt-1`}>
                      <i className={`${getChangeIcon(metric.change)} mr-1`}></i>
                      {Math.abs(metric.change).toFixed(2)}% {metric.changeLabel}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Detailed Metrics Table */}
          <div className="bg-blueGray-50 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-blueGray-700 mb-4">Detailed Statistics</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {detailedMetrics.map((metric, index) => (
                <div key={index} className="bg-white rounded p-3 border border-blueGray-200">
                  <div className="text-xs text-blueGray-500 uppercase tracking-wider mb-1">
                    {metric.label}
                  </div>
                  <div className={`text-lg font-semibold ${
                    metric.format === "currency" && metric.value < 0 ? "text-red-500" : "text-blueGray-700"
                  }`}>
                    {formatValue(metric.value, metric.format)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Risk Metrics */}
          <div className="mt-6 bg-blueGray-50 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-blueGray-700 mb-4">Risk Management</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded p-3 border border-blueGray-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-blueGray-500 uppercase">Portfolio Risk</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    (metrics.portfolio_risk || 0) < 0.3 ? "bg-emerald-100 text-emerald-800" :
                    (metrics.portfolio_risk || 0) < 0.7 ? "bg-yellow-100 text-yellow-800" :
                    "bg-red-100 text-red-800"
                  }`}>
                    {(metrics.portfolio_risk || 0) < 0.3 ? "Low" :
                     (metrics.portfolio_risk || 0) < 0.7 ? "Medium" : "High"}
                  </span>
                </div>
                <div className="text-lg font-semibold text-blueGray-700 mt-1">
                  {formatPercentage(metrics.portfolio_risk || 0)}
                </div>
              </div>
              
              <div className="bg-white rounded p-3 border border-blueGray-200">
                <div className="text-xs text-blueGray-500 uppercase mb-1">Exposure</div>
                <div className="text-lg font-semibold text-blueGray-700">
                  {formatCurrency(metrics.total_exposure || 0)}
                </div>
              </div>
              
              <div className="bg-white rounded p-3 border border-blueGray-200">
                <div className="text-xs text-blueGray-500 uppercase mb-1">Available Capital</div>
                <div className="text-lg font-semibold text-blueGray-700">
                  {formatCurrency(metrics.available_capital || 0)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

CardTradingMetrics.defaultProps = {
  metrics: {},
};

CardTradingMetrics.propTypes = {
  metrics: PropTypes.shape({
    total_pnl: PropTypes.number,
    pnl_change_24h: PropTypes.number,
    active_positions: PropTypes.number,
    positions_change: PropTypes.number,
    win_rate: PropTypes.number,
    win_rate_change: PropTypes.number,
    daily_volume: PropTypes.number,
    volume_change: PropTypes.number,
    total_trades: PropTypes.number,
    winning_trades: PropTypes.number,
    losing_trades: PropTypes.number,
    avg_trade: PropTypes.number,
    best_trade: PropTypes.number,
    worst_trade: PropTypes.number,
    sharpe_ratio: PropTypes.number,
    max_drawdown: PropTypes.number,
    portfolio_risk: PropTypes.number,
    total_exposure: PropTypes.number,
    available_capital: PropTypes.number,
  }),
};