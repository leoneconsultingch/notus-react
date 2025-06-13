import React, { useState, useEffect } from "react";

// components
import CardLineChart from "components/Cards/CardLineChart.js";
import CardBarChart from "components/Cards/CardBarChart.js";
import CardPageVisits from "components/Cards/CardPageVisits.js";
import CardSocialTraffic from "components/Cards/CardSocialTraffic.js";

// Trading specific components
import CardAgentStatus from "components/Cards/CardAgentStatus.js";
import CardTradingLogs from "components/Cards/CardTradingLogs.js";
import CardTradingMetrics from "components/Cards/CardTradingMetrics.js";
import CardTradingControls from "components/Cards/CardTradingControls.js";

export default function Dashboard() {
  const [agentStatus, setAgentStatus] = useState([]); // Inizializza come array vuoto
  const [logs, setLogs] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [isConnected, setIsConnected] = useState(false);

  // API calls to backend
  useEffect(() => {
    fetchAgentStatus();
    fetchLogs();
    setupWebSocket();
  }, []);

  const fetchAgentStatus = async () => {
    try {
      const response = await fetch('http://localhost:8000/agents/status');
      const data = await response.json();
      
      // Assicurati che data sia sempre un array
      if (Array.isArray(data)) {
        setAgentStatus(data);
      } else if (data && typeof data === 'object') {
        // Se è un oggetto, convertilo in array
        setAgentStatus([data]);
      } else {
        // Se non ci sono dati, usa array vuoto
        setAgentStatus([]);
      }
    } catch (error) {
      console.error('Error fetching agent status:', error);
      setAgentStatus([]); // In caso di errore, usa array vuoto
    }
  };

  const fetchLogs = async () => {
    try {
      const response = await fetch('http://localhost:8000/logs/latest');
      const data = await response.json();
      
      // Assicurati che data sia sempre un array
      if (Array.isArray(data)) {
        setLogs(data);
      } else {
        setLogs([]);
      }
    } catch (error) {
      console.error('Error fetching logs:', error);
      setLogs([]);
    }
  };

  const setupWebSocket = () => {
    try {
      const ws = new WebSocket('ws://localhost:8000/ws');
      
      ws.onopen = () => {
        setIsConnected(true);
        console.log('WebSocket connected');
      };
      
      ws.onmessage = (event) => {
        try {
          const newLog = JSON.parse(event.data);
          setLogs(prev => [newLog, ...prev.slice(0, 99)]); // Keep last 100 logs
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
      
      ws.onclose = () => {
        setIsConnected(false);
        console.log('WebSocket disconnected');
      };
      
      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setIsConnected(false);
      };
    } catch (error) {
      console.error('Error setting up WebSocket:', error);
    }
  };

  return (
    <>
      <div className="flex flex-wrap">
        <div className="w-full xl:w-8/12 mb-12 xl:mb-0 px-4">
          <CardTradingMetrics metrics={metrics} />
        </div>
        <div className="w-full xl:w-4/12 px-4">
          <CardTradingControls />
        </div>
      </div>
      <div className="flex flex-wrap mt-4">
        <div className="w-full xl:w-8/12 mb-12 xl:mb-0 px-4">
          <CardAgentStatus agents={agentStatus} />
        </div>
        <div className="w-full xl:w-4/12 px-4">
          <CardTradingLogs logs={logs} isConnected={isConnected} />
        </div>
      </div>
      <div className="flex flex-wrap mt-4">
        <div className="w-full mb-12 xl:mb-0 px-4">
          <CardLineChart title="Performance Chart" />
        </div>
      </div>
    </>
  );
}
