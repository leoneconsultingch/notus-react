import React, { useState, useEffect } from 'react';

const CardMarketData = () => {
    const [connection, setConnection] = useState('Disconnected');
    const [reconnectAttempts, setReconnectAttempts] = useState(0);
    const [debugLogs, setDebugLogs] = useState([]);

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

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">WebSocket Debug</h3>
                <div className="text-right">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                        connection === 'Connected' ? 'bg-green-100 text-green-800' : 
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
        </div>
    );
};

export default CardMarketData;