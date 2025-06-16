import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const CardMarketData = () => {
    const [connection, setConnection] = useState('Disconnected');
    const [reconnectAttempts, setReconnectAttempts] = useState(0);
    const [debugLogs, setDebugLogs] = useState([]);
    const [pnlData, setPnlData] = useState([]);
    const [timeframe, setTimeframe] = useState('1D');
    const [loading, setLoading] = useState(true);

    const addDebugLog = (message) => {
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = `${timestamp}: ${message}`;
        console.log(logEntry);
        setDebugLogs(prev => [logEntry, ...prev.slice(0, 19)]);
    };

    useEffect(() => {
        let ws;
        let reconnectTimeout;

        const connectWebSocket = () => {
            addDebugLog(`🔄 Tentativo connessione #${reconnectAttempts + 1}`);

            ws = new WebSocket('ws://localhost:8000/ws/market-data');

            ws.onopen = () => {
                setConnection('Connected');
                setReconnectAttempts(0);
                addDebugLog('✅ WebSocket CONNESSO con successo!');
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    addDebugLog(`📊 Dati ricevuti: ${data.bars?.length || 0} bars`);
                } catch (error) {
                    addDebugLog(`❌ Errore parsing dati: ${error.message}`);
                }
            };

            ws.onclose = (event) => {
                setConnection('Disconnected');
                addDebugLog(`🔌 WebSocket DISCONNESSO - Code: ${event.code}, Reason: ${event.reason || 'Unknown'}`);

                // Auto-riconnessione ogni 5 secondi (max 10 tentativi)
                if (reconnectAttempts < 10) {
                    reconnectTimeout = setTimeout(() => {
                        setReconnectAttempts(prev => prev + 1);
                        connectWebSocket();
                    }, 5000);
                    addDebugLog(`⏰ Riconnessione automatica tra 5 secondi...`);
                } else {
                    addDebugLog(`❌ Troppi tentativi di riconnessione falliti`);
                }
            };

            ws.onerror = (error) => {
                setConnection('Error');
                addDebugLog(`💥 Errore WebSocket: ${error.message || 'Errore sconosciuto'}`);
            };
        };

        // Prima connessione
        connectWebSocket();

        // Cleanup
        return () => {
            if (reconnectTimeout) clearTimeout(reconnectTimeout);
            if (ws) {
                addDebugLog('🧹 Chiusura WebSocket per cleanup');
                ws.close();
            }
        };
    }, [reconnectAttempts]);

    useEffect(() => {
        fetchPnLData();
        const interval = setInterval(fetchPnLData, 10000); // Update ogni 10 secondi
        return () => clearInterval(interval);
    }, [timeframe]);

    const fetchPnLData = async () => {
        try {
            const response = await fetch(`http://localhost:8000/api/pnl/history?timeframe=${timeframe}`);
            const data = await response.json();
            setPnlData(data.pnl_history);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching P&L data:', error);
            setLoading(false);
        }
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2
        }).format(value);
    };

    const currentPnL = pnlData.length > 0 ? pnlData[pnlData.length - 1]?.cumulative_pnl : 0;
    const pnlChange = pnlData.length > 1 ?
        pnlData[pnlData.length - 1]?.cumulative_pnl - pnlData[pnlData.length - 2]?.cumulative_pnl : 0;

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">WebSocket Debug</h3>
                <div className="text-right">
                    <span className={`px-2 py-1 text-xs rounded-full ${connection === 'Connected' ? 'bg-green-100 text-green-800' :
                            connection === 'Error' ? 'bg-red-100 text-red-800' :
                                'bg-yellow-100 text-yellow-800'
                        }`}>
                        {connection}
                    </span>
                    <div className="text-xs text-gray-500 mt-1">
                        Tentativi: {reconnectAttempts}
                    </div>
                </div>
            </div>

            {/* Console Debug Visibile */}
            <div className="bg-black text-green-400 p-4 rounded-lg font-mono text-xs max-h-60 overflow-y-auto">
                <div className="text-white mb-2">🐛 Console Debug:</div>
                {debugLogs.map((log, index) => (
                    <div key={index} className="mb-1">{log}</div>
                ))}
            </div>

            {/* Test Buttons */}
            <div className="mt-4 space-x-2">
                <button
                    onClick={() => addDebugLog('🧪 Test manuale cliccato')}
                    className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                >
                    🧪 Test Log
                </button>

                <button
                    onClick={() => window.location.reload()}
                    className="px-3 py-1 bg-orange-500 text-white rounded text-sm hover:bg-orange-600"
                >
                    🔄 Ricarica Pagina
                </button>
            </div>

            {/* P&L Chart */}
            <div className="mt-8">
                <h3 className="text-lg font-medium text-gray-900 mb-4">P&L Evolution</h3>
                <div className="flex items-center justify-between mb-4">
                    <div className="text-2xl font-bold">
                        {formatCurrency(currentPnL)}
                    </div>
                    <div className={`text-sm font-medium ${pnlChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {pnlChange >= 0 ? '+' : ''}{formatCurrency(pnlChange)}
                    </div>
                </div>

                <div className="flex space-x-2 mb-4">
                    {['1H', '1D', '1W', '1M'].map(tf => (
                        <button
                            key={tf}
                            onClick={() => setTimeframe(tf)}
                            className={`px-3 py-1 text-sm rounded ${timeframe === tf
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-gray-200 hover:bg-gray-300'
                                }`}
                        >
                            {tf}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="h-64 flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    </div>
                ) : (
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={pnlData}>
                                <defs>
                                    <linearGradient id="pnlGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="timestamp"
                                    tick={{ fontSize: 12 }}
                                    tickFormatter={(value) => new Date(value).toLocaleTimeString()}
                                />
                                <YAxis
                                    tick={{ fontSize: 12 }}
                                    tickFormatter={formatCurrency}
                                />
                                <Tooltip
                                    formatter={(value) => [formatCurrency(value), 'P&L']}
                                    labelFormatter={(label) => new Date(label).toLocaleString()}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="cumulative_pnl"
                                    stroke="#10B981"
                                    fillOpacity={1}
                                    fill="url(#pnlGradient)"
                                    strokeWidth={2}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CardMarketData;