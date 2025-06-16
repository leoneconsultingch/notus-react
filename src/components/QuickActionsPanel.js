import React, { useState } from 'react';
import { Power, AlertTriangle, Settings, TrendingUp, Pause, Play } from 'lucide-react';

export default function QuickActionsPanel() {
    const [tradingActive, setTradingActive] = useState(true);
    const [riskLevel, setRiskLevel] = useState(3);
    const [showEmergencyConfirm, setShowEmergencyConfirm] = useState(false);

    const handleEmergencyStop = () => {
        if (showEmergencyConfirm) {
            setTradingActive(false);
            setShowEmergencyConfirm(false);
            // Qui integreresti la chiamata API per emergency stop
            console.log('EMERGENCY STOP ACTIVATED');
        } else {
            setShowEmergencyConfirm(true);
            setTimeout(() => setShowEmergencyConfirm(false), 3000);
        }
    };

    const toggleTrading = () => {
        setTradingActive(!tradingActive);
        // Qui integreresti la chiamata API per start/stop trading
        console.log(`Trading ${!tradingActive ? 'STARTED' : 'STOPPED'}`);
    };

    const handleRiskChange = (e) => {
        setRiskLevel(parseInt(e.target.value));
        // Qui integreresti la chiamata API per aggiornare risk level
        console.log(`Risk Level changed to: ${e.target.value}`);
    };

    const getRiskColor = (level) => {
        if (level <= 2) return 'text-green-600';
        if (level <= 4) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getRiskLabel = (level) => {
        if (level <= 2) return 'Conservativo';
        if (level <= 4) return 'Moderato';
        return 'Aggressivo';
    };

    return (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                Controlli Rapidi
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Emergency Stop */}
                <div className="text-center">
                    <button
                        onClick={handleEmergencyStop}
                        className={`w-full p-4 rounded-lg font-bold text-white transition-all duration-300 ${
                            showEmergencyConfirm 
                                ? 'bg-red-600 hover:bg-red-700 animate-pulse' 
                                : 'bg-red-500 hover:bg-red-600'
                        }`}
                    >
                        <AlertTriangle className="w-6 h-6 mx-auto mb-2" />
                        {showEmergencyConfirm ? 'CONFERMA STOP' : 'EMERGENCY STOP'}
                    </button>
                    <p className="text-xs text-gray-500 mt-1">
                        {showEmergencyConfirm ? 'Clicca di nuovo per confermare' : 'Ferma tutto immediatamente'}
                    </p>
                </div>

                {/* Trading Toggle */}
                <div className="text-center">
                    <button
                        onClick={toggleTrading}
                        className={`w-full p-4 rounded-lg font-bold text-white transition-all duration-300 ${
                            tradingActive 
                                ? 'bg-orange-500 hover:bg-orange-600' 
                                : 'bg-green-500 hover:bg-green-600'
                        }`}
                    >
                        {tradingActive ? (
                            <Pause className="w-6 h-6 mx-auto mb-2" />
                        ) : (
                            <Play className="w-6 h-6 mx-auto mb-2" />
                        )}
                        {tradingActive ? 'PAUSE TRADING' : 'START TRADING'}
                    </button>
                    <p className="text-xs text-gray-500 mt-1">
                        {tradingActive ? 'Pausa operazioni' : 'Riprendi trading'}
                    </p>
                </div>

                {/* Risk Level Control */}
                <div className="text-center">
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <TrendingUp className={`w-6 h-6 mx-auto mb-2 ${getRiskColor(riskLevel)}`} />
                        <div className="text-sm font-medium text-gray-700 mb-2">Risk Level</div>
                        <input
                            type="range"
                            min="1"
                            max="5"
                            value={riskLevel}
                            onChange={handleRiskChange}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>1</span>
                            <span>5</span>
                        </div>
                    </div>
                    <p className={`text-xs mt-1 font-medium ${getRiskColor(riskLevel)}`}>
                        {getRiskLabel(riskLevel)}
                    </p>
                </div>

                {/* System Status */}
                <div className="text-center">
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <div className={`w-6 h-6 mx-auto mb-2 rounded-full flex items-center justify-center ${
                            tradingActive ? 'bg-green-500' : 'bg-gray-400'
                        }`}>
                            <Power className="w-4 h-4 text-white" />
                        </div>
                        <div className="text-sm font-medium text-gray-700 mb-1">Sistema</div>
                        <div className={`text-lg font-bold ${
                            tradingActive ? 'text-green-600' : 'text-gray-500'
                        }`}>
                            {tradingActive ? 'ATTIVO' : 'INATTIVO'}
                        </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                        Stato corrente sistema
                    </p>
                </div>
            </div>

            {/* Quick Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-4 border-t border-gray-200">
                <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">98.2%</div>
                    <div className="text-xs text-gray-500">Uptime</div>
                </div>
                <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">+2.4%</div>
                    <div className="text-xs text-gray-500">Performance</div>
                </div>
                <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">847</div>
                    <div className="text-xs text-gray-500">Orders</div>
                </div>
                <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">12ms</div>
                    <div className="text-xs text-gray-500">Latency</div>
                </div>
            </div>
        </div>
    );
}
