import React, { useEffect, useRef } from "react";
import PropTypes from "prop-types";

export default function CardTradingLogs({ logs = [], isConnected = false }) {
  const logsEndRef = useRef(null);

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [logs]);

  const getLogLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case "error":
        return "text-red-600 bg-red-50";
      case "warning":
      case "warn":
        return "text-yellow-600 bg-yellow-50";
      case "info":
        return "text-blue-600 bg-blue-50";
      case "success":
        return "text-emerald-600 bg-emerald-50";
      case "debug":
        return "text-purple-600 bg-purple-50";
      default:
        return "text-blueGray-600 bg-blueGray-50";
    }
  };

  const getLogIcon = (level) => {
    switch (level?.toLowerCase()) {
      case "error":
        return "fas fa-exclamation-triangle";
      case "warning":
      case "warn":
        return "fas fa-exclamation-circle";
      case "info":
        return "fas fa-info-circle";
      case "success":
        return "fas fa-check-circle";
      case "debug":
        return "fas fa-bug";
      default:
        return "fas fa-circle";
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return new Date().toLocaleTimeString();
    return new Date(timestamp).toLocaleTimeString();
  };

  const parseLogMessage = (message) => {
    // Try to extract log level from message if not provided separately
    const logLevelMatch = message?.match(/^\[(ERROR|WARN|WARNING|INFO|SUCCESS|DEBUG)\]/i);
    if (logLevelMatch) {
      return {
        level: logLevelMatch[1],
        message: message.replace(logLevelMatch[0], '').trim()
      };
    }
    return { level: 'info', message: message || '' };
  };

  return (
    <>
      <div className="relative flex flex-col min-w-0 break-words bg-white w-full mb-6 shadow-lg rounded">
        <div className="rounded-t mb-0 px-4 py-3 border-0">
          <div className="flex flex-wrap items-center">
            <div className="relative w-full px-4 max-w-full flex-grow flex-1">
              <h3 className="font-semibold text-base text-blueGray-700">
                Trading Logs
              </h3>
            </div>
            <div className="relative w-full px-4 max-w-full flex-grow flex-1 text-right">
              <div className="flex items-center justify-end space-x-2">
                <div className={`w-3 h-3 rounded-full ${
                  isConnected ? "bg-emerald-500" : "bg-red-500"
                }`}></div>
                <span className="text-xs font-semibold text-blueGray-500">
                  {isConnected ? "Live" : "Disconnected"}
                </span>
                <span className="text-xs font-semibold inline-block py-1 px-2 rounded-full text-blueGray-600 bg-blueGray-200 uppercase last:mr-0 mr-1">
                  {logs.length} logs
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="block w-full">
          <div className="h-96 overflow-y-auto px-4 pb-4" style={{ maxHeight: '400px' }}>
            {logs.length === 0 ? (
              <div className="text-center py-8">
                <i className="fas fa-file-alt text-4xl text-blueGray-300 mb-4"></i>
                <p className="text-blueGray-500">
                  No logs available. Start trading to see activity logs.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {logs.map((log, index) => {
                  const parsedLog = parseLogMessage(log.message || log.msg);
                  const logLevel = log.level || parsedLog.level;
                  const logMessage = log.message || parsedLog.message;
                  
                  return (
                    <div
                      key={index}
                      className={`flex items-start space-x-3 p-3 rounded-lg border-l-4 ${
                        getLogLevelColor(logLevel)
                      } border-l-current`}
                    >
                      <div className="flex-shrink-0 mt-0.5">
                        <i className={`${getLogIcon(logLevel)} text-sm`}></i>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium uppercase tracking-wide">
                            {logLevel}
                          </span>
                          <span className="text-xs text-blueGray-500">
                            {formatTimestamp(log.timestamp)}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed break-words">
                          {logMessage}
                        </p>
                        {log.agent && (
                          <div className="mt-1">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blueGray-100 text-blueGray-800">
                              <i className="fas fa-robot mr-1"></i>
                              {log.agent}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={logsEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Log Controls */}
        <div className="border-t border-blueGray-100 px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <button className="text-xs bg-blueGray-200 text-blueGray-700 px-3 py-1 rounded hover:bg-blueGray-300 transition-colors">
                <i className="fas fa-download mr-1"></i>
                Export Logs
              </button>
              <button className="text-xs bg-blueGray-200 text-blueGray-700 px-3 py-1 rounded hover:bg-blueGray-300 transition-colors">
                <i className="fas fa-trash mr-1"></i>
                Clear
              </button>
            </div>
            <div className="text-xs text-blueGray-500">
              {isConnected ? "Real-time updates enabled" : "Reconnecting..."}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

CardTradingLogs.defaultProps = {
  logs: [],
  isConnected: false,
};

CardTradingLogs.propTypes = {
  logs: PropTypes.arrayOf(
    PropTypes.shape({
      message: PropTypes.string,
      level: PropTypes.string,
      timestamp: PropTypes.string,
      agent: PropTypes.string,
    })
  ),
  isConnected: PropTypes.bool,
};