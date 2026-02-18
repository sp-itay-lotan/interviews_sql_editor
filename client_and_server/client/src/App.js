import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const DEFAULT_QUERY = 'SELECT * FROM titanic_dataset;';

  const [query, setQuery] = useState(() => {
    return localStorage.getItem('sqlQuery') || DEFAULT_QUERY
  });
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleQueryChange = (e) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
    localStorage.setItem('sqlQuery', newQuery);
  };

  const clearQuery = () => {
    setQuery(DEFAULT_QUERY);
    localStorage.removeItem('sqlQuery');
  };

  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

  const executeQuery = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post('/api/query', { query });
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.details || 'An error occurred while executing the query');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <h1>Run DataBase Query</h1>
      <div className="query-container">
        <textarea
          value={query}
          onChange={handleQueryChange}
          placeholder="Enter your SQL query here"
          className="query-input"
        />
      </div>
      <button onClick={executeQuery} disabled={loading} className="execute-button">
        {loading ? 'Executing...' : 'Execute Query'}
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
              {Object.keys(data[0]).map(key => (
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
    </div>
  );
}

export default App;
