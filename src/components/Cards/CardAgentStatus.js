import React from "react";
import PropTypes from "prop-types";

export default function CardAgentStatus({ agents = [] }) {
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
      case "running":
        return "text-emerald-500";
      case "inactive":
      case "stopped":
        return "text-red-500";
      case "paused":
        return "text-yellow-500";
      case "error":
        return "text-red-600";
      default:
        return "text-blueGray-400";
    }
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
      case "running":
        return "bg-emerald-100 text-emerald-800";
      case "inactive":
      case "stopped":
        return "bg-red-100 text-red-800";
      case "paused":
        return "bg-yellow-100 text-yellow-800";
      case "error":
        return "bg-red-100 text-red-800";
      default:
        return "bg-blueGray-100 text-blueGray-800";
    }
  };

  return (
    <>
      <div className="relative flex flex-col min-w-0 break-words bg-white w-full mb-6 shadow-lg rounded">
        <div className="rounded-t mb-0 px-4 py-3 border-0">
          <div className="flex flex-wrap items-center">
            <div className="relative w-full px-4 max-w-full flex-grow flex-1">
              <h3 className="font-semibold text-base text-blueGray-700">
                Trading Agents Status
              </h3>
            </div>
            <div className="relative w-full px-4 max-w-full flex-grow flex-1 text-right">
              <span className={`text-xs font-semibold inline-block py-1 px-2 rounded-full uppercase last:mr-0 mr-1 ${
                agents.length > 0 ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
              }`}>
                {agents.length} Agents
              </span>
            </div>
          </div>
        </div>

        <div className="block w-full overflow-x-auto">
          <table className="items-center bg-transparent w-full border-collapse">
            <thead>
              <tr>
                <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                  Agent Name
                </th>
                <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                  Status
                </th>
                <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                  Trades
                </th>
                <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                  P&L
                </th>
                <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                  Last Activity
                </th>
              </tr>
            </thead>

            <tbody>
              {agents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4 text-center text-blueGray-500">
                    No agents found. Start the trading system to see active agents.
                  </td>
                </tr>
              ) : (
                agents.map((agent, index) => (
                  <tr key={index}>
                    <th className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4 text-left text-blueGray-700">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-blueGray-200 rounded-full flex items-center justify-center mr-3">
                          <i className="fas fa-robot text-blueGray-500"></i>
                        </div>
                        {agent.name || `Agent ${index + 1}`}
                      </div>
                    </th>
                    <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                      <span className={`font-semibold inline-block py-1 px-2 rounded-full text-xs uppercase ${getStatusBadge(agent.status)}`}>
                        {agent.status || "Unknown"}
                      </span>
                    </td>
                    <td className="border-t-0 px-6 align-center border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                      <div className="text-blueGray-600 font-semibold">
                        {agent.trades_count || 0}
                      </div>
                    </td>
                    <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                      <div className={`flex items-center ${
                        (agent.pnl || 0) >= 0 ? "text-emerald-500" : "text-red-500"
                      }`}>
                        <span className="mr-2">
                          {(agent.pnl || 0) >= 0 ? (
                            <i className="fas fa-arrow-up"></i>
                          ) : (
                            <i className="fas fa-arrow-down"></i>
                          )}
                        </span>
                        ${(agent.pnl || 0).toFixed(2)}
                      </div>
                    </td>
                    <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                      <div className="text-blueGray-600">
                        {agent.last_activity ? new Date(agent.last_activity).toLocaleTimeString() : "N/A"}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

CardAgentStatus.defaultProps = {
  agents: [],
};

CardAgentStatus.propTypes = {
  agents: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
      status: PropTypes.string,
      trades_count: PropTypes.number,
      pnl: PropTypes.number,
      last_activity: PropTypes.string,
    })
  ),
};