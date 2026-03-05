import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App';
import * as queryHistory from './queryHistory';

const mockPost = jest.fn();
jest.mock('axios', () => ({
  __esModule: true,
  default: { post: (...args) => mockPost(...args) },
}));

describe('App', () => {
  beforeEach(() => {
    jest.spyOn(queryHistory, 'getQueryHistory').mockReturnValue([]);
    jest.spyOn(queryHistory, 'addToQueryHistory').mockImplementation(() => {});
    jest.spyOn(queryHistory, 'clearQueryHistory').mockImplementation(() => {});
    mockPost.mockResolvedValue({ data: [{ id: 1 }] });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('shows Run Query tab by default', () => {
    render(<App />);
    expect(screen.getByPlaceholderText('Enter your SQL query here')).toBeInTheDocument();
  });

  it('switches to Query History tab when clicked', () => {
    render(<App />);
    fireEvent.click(screen.getByText('Query History'));
    expect(screen.getByText('No queries in history yet.')).toBeInTheDocument();
  });

  it('adds query to history on successful execution', async () => {
    render(<App />);
    fireEvent.click(screen.getByText('Execute Query'));
    await screen.findByText('Query Results');
    expect(queryHistory.addToQueryHistory).toHaveBeenCalled();
  });

  it('stores formatted query in history to unite duplicates', async () => {
    render(<App />);
    const textarea = screen.getByPlaceholderText('Enter your SQL query here');
    fireEvent.change(textarea, { target: { value: 'select * from titanic_dataset' } });
    fireEvent.click(screen.getByText('Execute Query'));
    await screen.findByText('Query Results');
    const storedQuery = queryHistory.addToQueryHistory.mock.calls[0][0];
    expect(storedQuery).toContain('\n');
    expect(storedQuery.toLowerCase()).toContain('select');
  });

  it('loads history query into editor and switches to Run Query tab', () => {
    const historyItem = { query: 'SELECT id FROM users', timestamp: Date.now() };
    queryHistory.getQueryHistory.mockReturnValue([historyItem]);

    render(<App />);
    fireEvent.click(screen.getByText('Query History'));

    const queryButton = screen.getByText('SELECT id FROM users');
    fireEvent.click(queryButton);

    expect(screen.getByDisplayValue('SELECT id FROM users')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter your SQL query here')).toBeInTheDocument();
  });

  it('executes query on Ctrl+Enter when Run Query tab is active', async () => {
    render(<App />);
    fireEvent.keyDown(window, { key: 'Enter', ctrlKey: true, metaKey: false });
    await screen.findByText('Query Results');
    expect(mockPost).toHaveBeenCalled();
  });

  it('does not execute query on Ctrl+Enter when History tab is active', () => {
    render(<App />);
    fireEvent.click(screen.getByText('Query History'));
    fireEvent.keyDown(window, { key: 'Enter', ctrlKey: true, metaKey: false });
    expect(mockPost).not.toHaveBeenCalled();
  });

  it('formats query when Format button is clicked', () => {
    render(<App />);
    const textarea = screen.getByPlaceholderText('Enter your SQL query here');
    fireEvent.change(textarea, { target: { value: 'select * from users where id=1' } });
    fireEvent.click(screen.getByText('Format'));
    expect(textarea.value).toContain('\n');
    expect(textarea.value).toContain('from');
  });

  it('clears history when Clear History is clicked', () => {
    queryHistory.getQueryHistory.mockReturnValue([
      { query: 'SELECT 1', timestamp: Date.now() },
    ]);

    render(<App />);
    fireEvent.click(screen.getByText('Query History'));
    fireEvent.click(screen.getByText('Clear History'));

    expect(queryHistory.clearQueryHistory).toHaveBeenCalled();
  });
});
