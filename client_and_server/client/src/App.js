import React, { useState, useCallback, useEffect } from 'react';
import axios from 'axios';
import { format } from 'sql-formatter';
import { getQueryHistory, addToQueryHistory, clearQueryHistory } from './queryHistory';
import './App.css';

const TAB_RUN_QUERY = 'run';
const TAB_HISTORY = 'history';

function App() {
  const DEFAULT_QUERY = 'SELECT * FROM titanic_dataset;';

  const [activeTab, setActiveTab] = useState(TAB_RUN_QUERY);
  const [query, setQuery] = useState(() => {
    return localStorage.getItem('sqlQuery') || DEFAULT_QUERY;
  });
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState(getQueryHistory);

  const handleQueryChange = (e) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
    localStorage.setItem('sqlQuery', newQuery);
  };

  const clearQuery = () => {
    setQuery(DEFAULT_QUERY);
    localStorage.removeItem('sqlQuery');
  };

  const refreshHistory = useCallback(() => {
    setHistory(getQueryHistory());
  }, []);

  const handleClearHistory = () => {
    clearQueryHistory();
    refreshHistory();
  };

  const loadHistoryQuery = (queryText) => {
    setQuery(queryText);
    localStorage.setItem('sqlQuery', queryText);
    setActiveTab(TAB_RUN_QUERY);
  };

  const formatQuery = () => {
    try {
      const formatted = format(query, { language: 'postgresql' });
      setQuery(formatted);
      localStorage.setItem('sqlQuery', formatted);
      setError(null);
    } catch {
      setError('Could not format query. Check SQL syntax.');
    }
  };

  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

  const executeQuery = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post('/api/query', { query });
      setData(response.data);
      let toStore = query.trim();
      try {
        toStore = format(query, { language: 'postgresql' });
      } catch {
        /* keep original on format failure */
      }
      addToQueryHistory(toStore);
      refreshHistory();
    } catch (err) {
      setError(err.response?.data?.details || 'An error occurred while executing the query');
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [query, refreshHistory]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const isShortcut = (e.ctrlKey || e.metaKey) && e.key === 'Enter';
      if (!isShortcut || activeTab !== TAB_RUN_QUERY || loading) return;
      e.preventDefault();
      executeQuery();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, loading, executeQuery]);

  return (
    <div className="App">
      <h1>Run DataBase Query</h1>
      <div className="tabs">
        <button
          className={`tab ${activeTab === TAB_RUN_QUERY ? 'tab-active' : ''}`}
          onClick={() => setActiveTab(TAB_RUN_QUERY)}
        >
          Run Query
        </button>
        <button
          className={`tab ${activeTab === TAB_HISTORY ? 'tab-active' : ''}`}
          onClick={() => {
            setActiveTab(TAB_HISTORY);
            refreshHistory();
          }}
        >
          Query History
        </button>
      </div>
      {activeTab === TAB_RUN_QUERY && (
        <>
          <div className="query-container">
            <textarea
              value={query}
              onChange={handleQueryChange}
              placeholder="Enter your SQL query here"
              className="query-input"
            />
          </div>
          <button
            onClick={executeQuery}
            disabled={loading}
            className="execute-button"
            title="Ctrl+Enter (Windows/Linux) or ⌘+Enter (Mac)"
          >
            {loading ? 'Executing...' : 'Execute Query'}
          </button>
          <button onClick={formatQuery} className="format-button">
            Format
          </button>
          {isLocalhost && (
            <button onClick={clearQuery} className="clear-button">
              Clear Query
            </button>
          )}
          {error && <div className="error">Error: {error}</div>}
          {data.length > 0 && (
            <div className="results-container">
              <h2>Query Results</h2>
              <table>
                <thead>
                  <tr>
                    {Object.keys(data[0]).map((key) => (
                      <th key={key}>{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.map((row, index) => (
                    <tr key={index}>
                      {Object.values(row).map((value, i) => (
                        <td key={i}>{value !== null ? value.toString() : 'NULL'}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      {activeTab === TAB_HISTORY && (
        <div className="history-container">
          <button onClick={handleClearHistory} className="clear-history-button">
            Clear History
          </button>
          {history.length === 0 ? (
            <p className="history-empty">No queries in history yet.</p>
          ) : (
            <ul className="history-list">
              {history.map((item, index) => (
                <li key={`${item.timestamp}-${index}`} className="history-item">
                  <button
                    className="history-query-button"
                    onClick={() => loadHistoryQuery(item.query)}
                  >
                    <code className="history-query-text">{item.query}</code>
                    <span className="history-timestamp">
                      {new Date(item.timestamp).toLocaleString()}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
