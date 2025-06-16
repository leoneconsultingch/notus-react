import React, { useState, useEffect } from 'react';
import { Activity, DollarSign, Users, Clock, Wifi, WifiOff } from 'lucide-react';

export default function SystemStatusHeader() {
    const [systemStatus, setSystemStatus] = useState({
        isOnline: true,
        dailyPnL: 0,
        activeAgents: 0,
        lastUpdate: new Date(),
        totalTrades: 0
    });

    useEffect(() => {
        // Simula fetch dei dati di sistema
        const fetchSystemStatus = () => {
            setSystemStatus(prev => ({
                ...prev,
                dailyPnL: prev.dailyPnL + (Math.random() - 0.5) * 100,
                activeAgents: Math.floor(Math.random() * 5) + 2,
                lastUpdate: new Date(),
                totalTrades: prev.totalTrades + Math.floor(Math.random() * 3)
            }));
        };

        fetchSystemStatus();
        const interval = setInterval(fetchSystemStatus, 5000);
        return () => clearInterval(interval);
    }, []);

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2
        }).format(value);
    };

    return (
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 rounded-lg shadow-lg mb-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                
                {/* System Status */}
                <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                        {systemStatus.isOnline ? (
                            <Wifi className="w-5 h-5 text-green-300" />
                        ) : (
                            <WifiOff className="w-5 h-5 text-red-300" />
                        )}
                        <span className="font-medium">
                            {systemStatus.isOnline ? 'SISTEMA ONLINE' : 'SISTEMA OFFLINE'}
                        </span>
                    </div>
                    <div className={`w-3 h-3 rounded-full animate-pulse ${
                        systemStatus.isOnline ? 'bg-green-400' : 'bg-red-400'
                    }`}></div>
                </div>

                {/* Daily P&L */}
                <div className="flex items-center space-x-2 bg-white/10 px-4 py-2 rounded-lg backdrop-blur-sm">
                    <DollarSign className="w-5 h-5" />
                    <div>
                        <div className="text-sm opacity-80">P&L Today</div>
                        <div className={`text-lg font-bold ${
                            systemStatus.dailyPnL >= 0 ? 'text-green-300' : 'text-red-300'
                        }`}>
                            {formatCurrency(systemStatus.dailyPnL)}
                        </div>
                    </div>
                </div>

                {/* Active Agents */}
                <div className="flex items-center space-x-2 bg-white/10 px-4 py-2 rounded-lg backdrop-blur-sm">
                    <Users className="w-5 h-5" />
                    <div>
                        <div className="text-sm opacity-80">Agenti Attivi</div>
                        <div className="text-lg font-bold text-blue-200">
                            {systemStatus.activeAgents}
                        </div>
                    </div>
                </div>

                {/* Trades Count */}
                <div className="flex items-center space-x-2 bg-white/10 px-4 py-2 rounded-lg backdrop-blur-sm">
                    <Activity className="w-5 h-5" />
                    <div>
                        <div className="text-sm opacity-80">Trades Today</div>
                        <div className="text-lg font-bold text-yellow-200">
                            {systemStatus.totalTrades}
                        </div>
                    </div>
                </div>

                {/* Last Update */}
                <div className="flex items-center space-x-2 text-sm opacity-75">
                    <Clock className="w-4 h-4" />
                    <span>
                        Aggiornato: {systemStatus.lastUpdate.toLocaleTimeString('it-IT')}
                    </span>
                </div>
            </div>
        </div>
    );
}
