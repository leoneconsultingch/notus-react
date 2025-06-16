import React from "react";

// Components
import SystemStatusHeader from "components/SystemStatusHeader.js";
import QuickActionsPanel from "components/QuickActionsPanel.js";
import CardLineChart from "components/Cards/CardLineChart.js";
import CardPageVisits from "components/Cards/CardPageVisits.js";
import CardSocialTraffic from "components/Cards/CardSocialTraffic.js";
import CardAgentStatus from "components/Cards/CardAgentStatus.js";
import CardTradingMetrics from "components/Cards/CardTradingMetrics.js";
import CardCorrelationWidget from "components/CardCorrelationWidget.js";
import CardTradingControls from "components/Cards/CardTradingControls.js";
import CardTradingLogs from "components/Cards/CardTradingLogs.js";
import CardPnLChart from "components/CardPnLChart.js";

export default function Dashboard() {
  const [agentStatus, setAgentStatus] = React.useState([
    { id: "1", name: "Agent Alpha", status: "active" },
    { id: "2", name: "Agent Beta", status: "stopped" },
  ]);

  const metrics = {
    totalTrades: 1247,
    profitLoss: 12500.75,
    winRate: 68.5,
    dailyVolume: 2450000
  };

  return (
    <>
      {/* HEADER: STATUS SISTEMA */}
      <SystemStatusHeader />

      {/* QUICK ACTIONS PANEL */}
      <QuickActionsPanel />

      {/* SEZIONE 1: METRICHE PRINCIPALI */}
      <div className="flex flex-wrap mb-6">
        <div className="w-full xl:w-8/12 px-4">
          <CardTradingMetrics metrics={metrics} />
        </div>
        <div className="w-full xl:w-4/12 px-4">
          <CardPnLChart />
        </div>
      </div>

      {/* SEZIONE 2: OPERATIVITÀ */}
      <div className="flex flex-wrap mb-6">
        <div className="w-full xl:w-8/12 px-4">
          <CardAgentStatus agents={agentStatus} />
        </div>
        <div className="w-full xl:w-4/12 px-4">
          <CardTradingControls />
        </div>
      </div>

      {/* SEZIONE 3: ANALYTICS */}
      <div className="flex flex-wrap mb-6">
        <div className="w-full xl:w-8/12 px-4">
          <CardLineChart />
        </div>
        <div className="w-full xl:w-4/12 px-4">
          <CardCorrelationWidget />
        </div>
      </div>

      {/* SEZIONE 4: LOGS E DETTAGLI */}
      <div className="flex flex-wrap mb-6">
        <div className="w-full xl:w-6/12 px-4">
          <CardTradingLogs />
        </div>
        <div className="w-full xl:w-6/12 px-4">
          <CardPageVisits />
        </div>
      </div>

      {/* SEZIONE 5: ANALYTICS AVANZATE */}
      <div className="flex flex-wrap">
        <div className="w-full px-4">
          <CardSocialTraffic />
        </div>
      </div>
    </>
  );
}
