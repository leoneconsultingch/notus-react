import React, { useState, useEffect, useMemo } from 'react';
import { Eye, EyeOff, TrendingUp, TrendingDown, Activity } from 'lucide-react';

export default function CardCorrelationHeatmap() {
    const [correlationData, setCorrelationData] = useState({});
    const [loading, setLoading] = useState(true);
    const [selectedAssets, setSelectedAssets] = useState(new Set());
    const [hoveredCell, setHoveredCell] = useState(null);
    const [filterThreshold, setFilterThreshold] = useState(0);

    useEffect(() => {
        fetchCorrelationData();
        const interval = setInterval(fetchCorrelationData, 10000);
        return () => clearInterval(interval);
    }, []);

    const fetchCorrelationData = async () => {
        try {
            const response = await fetch('http://localhost:8000/api/correlation/matrix');
            const data = await response.json();
            setCorrelationData(data.correlation_matrix);
            
            // Initialize with all assets selected
            if (data.correlation_matrix.symbols) {
                setSelectedAssets(new Set(data.correlation_matrix.symbols));
            }
            setLoading(false);
        } catch (error) {
            console.error('Error fetching correlation data:', error);
            setLoading(false);
        }
    };

    // Filter data based on selected assets
    const filteredData = useMemo(() => {
        if (!correlationData.symbols || !correlationData.matrix) return { symbols: [], matrix: [] };
        
        const symbols = correlationData.symbols.filter(symbol => selectedAssets.has(symbol));
        const indices = correlationData.symbols
            .map((symbol, index) => selectedAssets.has(symbol) ? index : null)
            .filter(index => index !== null);
        
        const matrix = indices.map(i => 
            indices.map(j => correlationData.matrix[i][j])
        );
        
        return { symbols, matrix };
    }, [correlationData, selectedAssets]);

    // Color scale with smooth transitions
    const getCorrelationColor = (value) => {
        const intensity = Math.abs(value);
        
        if (value > 0.8) return 'bg-red-700 text-white';
        if (value > 0.6) return 'bg-red-500 text-white';
        if (value > 0.4) return 'bg-red-300 text-gray-900';
        if (value > 0.2) return 'bg-red-100 text-gray-800';
        if (value > -0.2) return 'bg-gray-50 text-gray-700';
        if (value > -0.4) return 'bg-blue-100 text-gray-800';
        if (value > -0.6) return 'bg-blue-300 text-gray-900';
        if (value > -0.8) return 'bg-blue-500 text-white';
        return 'bg-blue-700 text-white';
    };

    const getCorrelationDescription = (value) => {
        const absValue = Math.abs(value);
        if (absValue > 0.8) return value > 0 ? 'Correlazione Molto Forte Positiva' : 'Correlazione Molto Forte Negativa';
        if (absValue > 0.6) return value > 0 ? 'Correlazione Forte Positiva' : 'Correlazione Forte Negativa';
        if (absValue > 0.4) return value > 0 ? 'Correlazione Moderata Positiva' : 'Correlazione Moderata Negativa';
        if (absValue > 0.2) return value > 0 ? 'Correlazione Debole Positiva' : 'Correlazione Debole Negativa';
        return 'Correlazione Molto Debole/Nulla';
    };

    const toggleAssetSelection = (asset) => {
        const newSelected = new Set(selectedAssets);
        if (newSelected.has(asset)) {
            if (newSelected.size > 2) { // Keep at least 2 assets
                newSelected.delete(asset);
            }
        } else {
            newSelected.add(asset);
        }
        setSelectedAssets(newSelected);
    };

    // Statistics
    const stats = useMemo(() => {
        const flatMatrix = filteredData.matrix.flat().filter((_, i, arr) => {
            const row = Math.floor(i / filteredData.symbols.length);
            const col = i % filteredData.symbols.length;
            return row !== col; // Exclude diagonal
        });
        
        return {
            total: filteredData.symbols.length,
            strongPositive: flatMatrix.filter(v => v > 0.6).length,
            strongNegative: flatMatrix.filter(v => v < -0.6).length,
            average: flatMatrix.length > 0 ? flatMatrix.reduce((a, b) => a + b, 0) / flatMatrix.length : 0
        };
    }, [filteredData]);

    if (loading) {
        return (
            <div className="bg-white rounded-2xl shadow-lg p-8 h-full animate-pulse">
                <div className="h-8 bg-gray-200 rounded-lg mb-6 w-2/3"></div>
                <div className="h-96 bg-gray-100 rounded-xl"></div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden h-full flex flex-col">
            {/* Header */}
            <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-1">
                            Matrice di Correlazione
                        </h3>
                        <p className="text-sm text-gray-600">
                            Analisi real-time delle correlazioni tra asset
                        </p>
                    </div>
                    <div className="flex flex-col sm:items-end gap-2">
                        <div className="text-xs text-gray-500 bg-white px-3 py-1 rounded-full shadow-sm">
                            Aggiornato: {new Date().toLocaleTimeString('it-IT')}
                        </div>
                    </div>
                </div>
            </div>

            {/* Asset Filter Controls */}
            <div className="px-8 py-4 bg-gray-50 border-b border-gray-100">
                <div className="flex flex-wrap gap-2">
                    {correlationData.symbols?.map(asset => (
                        <button
                            key={asset}
                            onClick={() => toggleAssetSelection(asset)}
                            className={`
                                inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200
                                ${selectedAssets.has(asset) 
                                    ? 'bg-blue-100 text-blue-700 border-2 border-blue-200 hover:bg-blue-200' 
                                    : 'bg-white text-gray-600 border-2 border-gray-200 hover:bg-gray-50'
                                }
                            `}
                        >
                            {selectedAssets.has(asset) ? (
                                <Eye className="w-3 h-3" />
                            ) : (
                                <EyeOff className="w-3 h-3" />
                            )}
                            {asset}
                        </button>
                    ))}
                </div>
            </div>

            {/* Matrix Container */}
            <div className="flex-1 p-8 overflow-hidden">
                <div className="relative">
                    <div className="overflow-auto max-h-96 rounded-xl border border-gray-200 shadow-inner">
                        <table className="w-full border-collapse">
                            <thead className="sticky top-0 bg-white z-10">
                                <tr>
                                    <th className="w-16 h-16 border-b border-gray-200"></th>
                                    {filteredData.symbols.map(symbol => (
                                        <th key={symbol} className="w-16 h-16 border-b border-gray-200 relative">
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <span className="transform -rotate-45 text-xs font-bold text-gray-700 whitespace-nowrap">
                                                    {symbol}
                                                </span>
                                            </div>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filteredData.matrix.map((row, i) => (
                                    <tr key={i} className="hover:bg-gray-50/50">
                                        <td className="w-16 h-16 border-r border-gray-200 bg-gray-50 sticky left-0 z-10">
                                            <div className="flex items-center justify-center h-full">
                                                <span className="text-xs font-bold text-gray-700">
                                                    {filteredData.symbols[i]}
                                                </span>
                                            </div>
                                        </td>
                                        {row.map((value, j) => (
                                            <td key={j} className="w-16 h-16 p-1 border-r border-b border-gray-100">
                                                <div 
                                                    className={`
                                                        w-full h-full flex items-center justify-center rounded-lg text-xs font-bold
                                                        cursor-pointer transition-all duration-300 hover:scale-110 hover:z-20 hover:shadow-lg
                                                        ${getCorrelationColor(value)}
                                                        ${i === j ? 'ring-2 ring-gray-300' : ''}
                                                    `}
                                                    onMouseEnter={() => setHoveredCell({ i, j, value, symbol1: filteredData.symbols[i], symbol2: filteredData.symbols[j] })}
                                                    onMouseLeave={() => setHoveredCell(null)}
                                                >
                                                    {Math.abs(value) >= filterThreshold ? value.toFixed(2) : '·'}
                                                </div>
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Tooltip */}
                    {hoveredCell && (
                        <div className="absolute z-50 bg-gray-900 text-white px-4 py-3 rounded-lg shadow-xl text-sm whitespace-nowrap pointer-events-none transform -translate-x-1/2 -translate-y-full">
                            <div className="font-bold mb-1">
                                {hoveredCell.symbol1} ↔ {hoveredCell.symbol2}
                            </div>
                            <div className="text-gray-300 mb-1">
                                Correlazione: <span className="font-mono font-bold">{hoveredCell.value.toFixed(3)}</span>
                            </div>
                            <div className="text-xs text-gray-400">
                                {getCorrelationDescription(hoveredCell.value)}
                            </div>
                            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full">
                                <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Color Legend */}
            <div className="px-8 py-4 bg-gray-50 border-t border-gray-100">
                <div className="text-sm font-medium text-gray-700 mb-3">Scala di Correlazione</div>
                <div className="flex items-center justify-between space-x-2 mb-4">
                    <div className="flex items-center space-x-1">
                        <div className="w-6 h-4 bg-blue-700 rounded-sm"></div>
                        <span className="text-xs text-gray-600">-1.0</span>
                    </div>
                    <div className="flex-1 h-4 bg-gradient-to-r from-blue-700 via-blue-300 via-gray-50 via-red-300 to-red-700 rounded-sm mx-2"></div>
                    <div className="flex items-center space-x-1">
                        <span className="text-xs text-gray-600">+1.0</span>
                        <div className="w-6 h-4 bg-red-700 rounded-sm"></div>
                    </div>
                </div>
                <div className="flex justify-center space-x-6 text-xs text-gray-500">
                    <span>Negativa Forte</span>
                    <span>Neutra</span>
                    <span>Positiva Forte</span>
                </div>
            </div>

            {/* Footer Stats */}
            <div className="px-8 py-6 bg-gradient-to-r from-gray-50 to-gray-100 border-t border-gray-200">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="text-center">
                        <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl mb-2">
                            <Activity className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                        <div className="text-xs text-gray-600 font-medium">Asset Attivi</div>
                    </div>
                    <div className="text-center">
                        <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-xl mb-2">
                            <TrendingUp className="w-6 h-6 text-green-600" />
                        </div>
                        <div className="text-2xl font-bold text-green-600">{stats.strongPositive}</div>
                        <div className="text-xs text-gray-600 font-medium">Correlazioni Forti +</div>
                    </div>
                    <div className="text-center">
                        <div className="inline-flex items-center justify-center w-12 h-12 bg-red-100 rounded-xl mb-2">
                            <TrendingDown className="w-6 h-6 text-red-600" />
                        </div>
                        <div className="text-2xl font-bold text-red-600">{stats.strongNegative}</div>
                        <div className="text-xs text-gray-600 font-medium">Correlazioni Forti -</div>
                    </div>
                    <div className="text-center">
                        <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl mb-2">
                            <div className="w-6 h-6 bg-gradient-to-r from-blue-400 to-red-400 rounded-full"></div>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">{stats.average.toFixed(3)}</div>
                        <div className="text-xs text-gray-600 font-medium">Media Correlazioni</div>
                    </div>
                </div>
            </div>
        </div>
    );
}