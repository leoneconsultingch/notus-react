import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Eye, ChevronRight } from 'lucide-react';

export default function CardCorrelationWidget() {
    const [correlationData, setCorrelationData] = useState({});
    const [loading, setLoading] = useState(true);
    const [showExpanded, setShowExpanded] = useState(false);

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
            setLoading(false);
        } catch (error) {
            console.error('Error fetching correlation data:', error);
            setLoading(false);
        }
    };

    // Trova le correlazioni più significative
    const getTopCorrelations = () => {
        if (!correlationData.symbols || !correlationData.matrix) return [];
        
        const correlations = [];
        const symbols = correlationData.symbols;
        const matrix = correlationData.matrix;
        
        for (let i = 0; i < symbols.length; i++) {
            for (let j = i + 1; j < symbols.length; j++) {
                const value = matrix[i][j];
                correlations.push({
                    pair: `${symbols[i]} ↔ ${symbols[j]}`,
                    value: value,
                    absValue: Math.abs(value),
                    type: value > 0 ? 'positive' : 'negative'
                });
            }
        }
        
        // Ordina per valore assoluto (più significative)
        return correlations
            .sort((a, b) => b.absValue - a.absValue)
            .slice(0, 5);
    };

    const getCorrelationIcon = (type, value) => {
        if (Math.abs(value) > 0.7) {
            return type === 'positive' ? 
                <TrendingUp className="w-4 h-4 text-green-600" /> : 
                <TrendingDown className="w-4 h-4 text-red-600" />;
        }
        return <Eye className="w-4 h-4 text-gray-400" />;
    };

    const getCorrelationColor = (value) => {
        const abs = Math.abs(value);
        if (abs > 0.7) return value > 0 ? 'text-green-600' : 'text-red-600';
        if (abs > 0.4) return value > 0 ? 'text-green-500' : 'text-red-500';
        return 'text-gray-500';
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl shadow-md p-6 animate-pulse">
                <div className="h-6 bg-gray-200 rounded mb-4 w-2/3"></div>
                <div className="space-y-3">
                    {[1,2,3,4,5].map(i => (
                        <div key={i} className="h-4 bg-gray-100 rounded"></div>
                    ))}
                </div>
            </div>
        );
    }

    const topCorrelations = getTopCorrelations();

    return (
        <div className="bg-white rounded-xl shadow-md p-6 h-full">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-1">
                        🔗 Correlazioni Top
                    </h3>
                    <p className="text-sm text-gray-500">
                        Le 5 più significative
                    </p>
                </div>
                <div className="text-xs text-gray-400 bg-gray-50 px-3 py-1 rounded-full">
                    {new Date().toLocaleTimeString('it-IT')}
                </div>
            </div>

            {/* Top Correlations List */}
            <div className="space-y-4 mb-6">
                {topCorrelations.map((corr, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className="flex items-center space-x-3">
                            {getCorrelationIcon(corr.type, corr.value)}
                            <div>
                                <div className="text-sm font-medium text-gray-700">
                                    {corr.pair}
                                </div>
                                <div className="text-xs text-gray-500">
                                    {corr.absValue > 0.7 ? 'Correlazione Forte' : 
                                     corr.absValue > 0.4 ? 'Correlazione Moderata' : 'Correlazione Debole'}
                                </div>
                            </div>
                        </div>
                        <div className={`text-lg font-bold ${getCorrelationColor(corr.value)}`}>
                            {corr.value > 0 ? '+' : ''}{corr.value.toFixed(2)}
                        </div>
                    </div>
                ))}
            </div>

            {/* Actions */}
            <div className="border-t pt-4">
                <button 
                    onClick={() => setShowExpanded(!showExpanded)}
                    className="w-full flex items-center justify-center space-x-2 py-2 px-4 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors"
                >
                    <span className="text-sm font-medium">
                        {showExpanded ? 'Nascondi Matrice' : 'Vedi Matrice Completa'}
                    </span>
                    <ChevronRight className={`w-4 h-4 transition-transform ${showExpanded ? 'rotate-90' : ''}`} />
                </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-2 mt-4">
                <div className="text-center p-2 bg-green-50 rounded">
                    <div className="text-sm font-bold text-green-600">
                        {topCorrelations.filter(c => c.type === 'positive' && c.absValue > 0.6).length}
                    </div>
                    <div className="text-xs text-green-500">Positive</div>
                </div>
                <div className="text-center p-2 bg-red-50 rounded">
                    <div className="text-sm font-bold text-red-600">
                        {topCorrelations.filter(c => c.type === 'negative' && c.absValue > 0.6).length}
                    </div>
                    <div className="text-xs text-red-500">Negative</div>
                </div>
                <div className="text-center p-2 bg-gray-50 rounded">
                    <div className="text-sm font-bold text-gray-600">
                        {correlationData.symbols?.length || 0}
                    </div>
                    <div className="text-xs text-gray-500">Assets</div>
                </div>
            </div>
        </div>
    );
}
