import React from 'react';
import CardAgentStatus from '../components/CardAgentStatus';
import CardTradingLogs from '../components/CardTradingLogs';
import CardTradingMetrics from '../components/CardTradingMetrics';
import CardTradingControls from '../components/CardTradingControls';
import CardMarketData from '../components/CardMarketData'; // Nuovo componente
import CardCorrelationHeatmap from '../components/CardCorrelationHeatmap';
import CardPnLChart from '../components/CardPnLChart';

const AdminDashboard = () => {
    return (
        <div className="min-h-screen bg-gray-100">
            <div className="py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="md:flex md:items-center md:justify-between">
                        <div className="flex-1 min-w-0">
                            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
                                MultiAgent HFT Dashboard
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Live trading system monitoring and control
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
                    {/* Market Data Real-time - NUOVO */}
                    <div className="xl:col-span-2">
                        <CardMarketData />
                    </div>
                    
                    {/* Agent Status */}
                    <div>
                        <CardAgentStatus />
                    </div>
                    
                    {/* Trading Logs */}
                    <div className="xl:col-span-2">
                        <CardTradingLogs />
                    </div>
                    
                    {/* Trading Controls */}
                    <div>
                        <CardTradingControls />
                    </div>
                    
                    {/* Trading Metrics - Full width */}
                    <div className="xl:col-span-3">
                        <CardTradingMetrics />
                    </div>
                </div>

                {/* Aggiungi questa nuova sezione */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                    <CardCorrelationHeatmap />
                    <CardPnLChart />
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;