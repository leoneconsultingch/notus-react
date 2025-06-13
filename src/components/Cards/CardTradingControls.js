import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

export default function CardTradingControls({ onSystemChange }) {
  const [systemStatus, setSystemStatus] = useState("stopped");
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [config, setConfig] = useState({
    max_positions: 10,
    risk_per_trade: 0.02,
    stop_loss: 0.05,
    take_profit: 0.10,
    trading_mode: "live"
  });

  useEffect(() => {
    fetchSystemStatus();
    fetchConfig();
  }, []);

  const fetchSystemStatus = async () => {
    try {
      const response = await fetch('http://localhost:8000/system/status');
      const data = await response.json();
      setSystemStatus(data.status || "stopped");
      setLastUpdate(new Date().toLocaleTimeString());
    } catch (error) {
      console.error('Error fetching system status:', error);
    }
  };

  const fetchConfig = async () => {
    try {
      const response = await fetch('http://localhost:8000/system/config');
      const data = await response.json();
      setConfig(prev => ({ ...prev, ...data }));
    } catch (error) {
      console.error('Error fetching config:', error);
    }
  };

  const handleSystemControl = async (action) => {
    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/system/${action}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setSystemStatus(data.status);
        setLastUpdate(new Date().toLocaleTimeString());
        if (onSystemChange) {
          onSystemChange(data.status);
        }
      }
    } catch (error) {
      console.error(`Error ${action} system:`, error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfigChange = (key, value) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const saveConfig = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8000/system/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(config),
      });
      
      if (response.ok) {
        setLastUpdate(new Date().toLocaleTimeString());
      }
    } catch (error) {
      console.error('Error saving config:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "running":
        return "bg-emerald-500";
      case "paused":
        return "bg-yellow-500";
      case "error":
        return "bg-red-500";
      default:
        return "bg-blueGray-400";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "running":
        return "System Running";
      case "paused":
        return "System Paused";
      case "error":
        return "System Error";
      default:
        return "System Stopped";
    }
  };

  return (
    <>
      <div className="relative flex flex-col min-w-0 break-words bg-white w-full mb-6 shadow-lg rounded">
        <div className="rounded-t mb-0 px-4 py-3 border-0">
          <div className="flex flex-wrap items-center">
            <div className="relative w-full px-4 max-w-full flex-grow flex-1">
              <h3 className="font-semibold text-base text-blueGray-700">
                Trading Controls
              </h3>
            </div>
            <div className="relative w-full px-4 max-w-full flex-grow flex-1 text-right">
              <div className="flex items-center justify-end space-x-2">
                <div className={`w-3 h-3 rounded-full ${getStatusColor(systemStatus)}`}></div>
                <span className="text-xs font-semibold text-blueGray-500">
                  {getStatusText(systemStatus)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 pb-4">
          {/* System Status Card */}
          <div className="bg-blueGray-50 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-blueGray-700">System Status</h4>
              {lastUpdate && (
                <span className="text-xs text-blueGray-500">
                  Last updated: {lastUpdate}
                </span>
              )}
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleSystemControl('start')}
                disabled={isLoading || systemStatus === 'running'}
                className={`flex items-center justify-center px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                  systemStatus === 'running' 
                    ? 'bg-blueGray-300 text-blueGray-500 cursor-not-allowed'
                    : 'bg-emerald-500 hover:bg-emerald-600 text-white'
                }`}
              >
                {isLoading ? (
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                ) : (
                  <i className="fas fa-play mr-2"></i>
                )}
                Start Trading
              </button>
              
              <button
                onClick={() => handleSystemControl('stop')}
                disabled={isLoading || systemStatus === 'stopped'}
                className={`flex items-center justify-center px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                  systemStatus === 'stopped'
                    ? 'bg-blueGray-300 text-blueGray-500 cursor-not-allowed'
                    : 'bg-red-500 hover:bg-red-600 text-white'
                }`}
              >
                {isLoading ? (
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                ) : (
                  <i className="fas fa-stop mr-2"></i>
                )}
                Stop Trading
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mt-3">
              <button
                onClick={() => handleSystemControl('pause')}
                disabled={isLoading || systemStatus !== 'running'}
                className={`flex items-center justify-center px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                  systemStatus !== 'running'
                    ? 'bg-blueGray-300 text-blueGray-500 cursor-not-allowed'
                    : 'bg-yellow-500 hover:bg-yellow-600 text-white'
                }`}
              >
                <i className="fas fa-pause mr-2"></i>
                Pause
              </button>
              
              <button
                onClick={() => handleSystemControl('restart')}
                disabled={isLoading}
                className="flex items-center justify-center px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium text-sm transition-colors"
              >
                <i className="fas fa-redo mr-2"></i>
                Restart
              </button>
            </div>
          </div>

          {/* Configuration Panel */}
          <div className="bg-blueGray-50 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-blueGray-700">Configuration</h4>
              <button
                onClick={saveConfig}
                disabled={isLoading}
                className="text-xs bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded transition-colors"
              >
                <i className="fas fa-save mr-1"></i>
                Save
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-blueGray-600 mb-1">
                  Max Positions
                </label>
                <input
                  type="number"
                  value={config.max_positions}
                  onChange={(e) => handleConfigChange('max_positions', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-blueGray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="1"
                  max="100"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-blueGray-600 mb-1">
                  Risk per Trade (%)
                </label>
                <input
                  type="number"
                  value={config.risk_per_trade * 100}
                  onChange={(e) => handleConfigChange('risk_per_trade', parseFloat(e.target.value) / 100)}
                  className="w-full px-3 py-2 border border-blueGray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0.1"
                  max="10"
                  step="0.1"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-blueGray-600 mb-1">
                  Stop Loss (%)
                </label>
                <input
                  type="number"
                  value={config.stop_loss * 100}
                  onChange={(e) => handleConfigChange('stop_loss', parseFloat(e.target.value) / 100)}
                  className="w-full px-3 py-2 border border-blueGray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0.1"
                  max="50"
                  step="0.1"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-blueGray-600 mb-1">
                  Take Profit (%)
                </label>
                <input
                  type="number"
                  value={config.take_profit * 100}
                  onChange={(e) => handleConfigChange('take_profit', parseFloat(e.target.value) / 100)}
                  className="w-full px-3 py-2 border border-blueGray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0.1"
                  max="100"
                  step="0.1"
                />
              </div>
            </div>
            
            <div className="mt-4">
              <label className="block text-xs font-medium text-blueGray-600 mb-1">
                Trading Mode
              </label>
              <select
                value={config.trading_mode}
                onChange={(e) => handleConfigChange('trading_mode', e.target.value)}
                className="w-full px-3 py-2 border border-blueGray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="live">Live Trading</option>
                <option value="paper">Paper Trading</option>
                <option value="backtest">Backtest Mode</option>
              </select>
            </div>
          </div>

          {/* Emergency Controls */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-red-700 mb-3">Emergency Controls</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                onClick={() => handleSystemControl('emergency_stop')}
                className="flex items-center justify-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium text-sm transition-colors"
              >
                <i className="fas fa-exclamation-triangle mr-2"></i>
                Emergency Stop
              </button>
              
              <button
                onClick={() => handleSystemControl('close_all_positions')}
                className="flex items-center justify-center px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium text-sm transition-colors"
              >
                <i className="fas fa-times-circle mr-2"></i>
                Close All Positions
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

CardTradingControls.defaultProps = {
  onSystemChange: null,
};

CardTradingControls.propTypes = {
  onSystemChange: PropTypes.func,
};