import { getQueryHistory, addToQueryHistory, clearQueryHistory } from './queryHistory';

describe('queryHistory', () => {
  const storage = {};

  beforeEach(() => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => storage[key] ?? null);
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation((key, value) => {
      storage[key] = value;
    });
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation((key) => {
      delete storage[key];
    });
    Object.keys(storage).forEach((k) => delete storage[k]);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('getQueryHistory', () => {
    it('returns empty array when storage is empty', () => {
      expect(getQueryHistory()).toEqual([]);
    });

    it('returns parsed history from storage', () => {
      const history = [{ query: 'SELECT 1', timestamp: 123 }];
      storage['sqlQueryHistory'] = JSON.stringify(history);
      expect(getQueryHistory()).toEqual(history);
    });

    it('returns empty array when storage has invalid JSON', () => {
      storage['sqlQueryHistory'] = 'invalid';
      expect(getQueryHistory()).toEqual([]);
    });
  });

  describe('addToQueryHistory', () => {
    it('adds query to empty history', () => {
      addToQueryHistory('SELECT * FROM users');
      expect(getQueryHistory()).toHaveLength(1);
      expect(getQueryHistory()[0].query).toBe('SELECT * FROM users');
    });

    it('ignores empty or whitespace-only queries', () => {
      addToQueryHistory('');
      addToQueryHistory('   ');
      expect(getQueryHistory()).toHaveLength(0);
    });

    it('moves duplicate query to top', () => {
      addToQueryHistory('SELECT 1');
      addToQueryHistory('SELECT 2');
      addToQueryHistory('SELECT 1');
      const history = getQueryHistory();
      expect(history).toHaveLength(2);
      expect(history[0].query).toBe('SELECT 1');
    });

    it('limits history to 25 items', () => {
      for (let i = 0; i < 30; i++) {
        addToQueryHistory(`SELECT ${i}`);
      }
      expect(getQueryHistory()).toHaveLength(25);
      expect(getQueryHistory()[0].query).toBe('SELECT 29');
    });
  });

  describe('clearQueryHistory', () => {
    it('removes history from storage', () => {
      addToQueryHistory('SELECT 1');
      expect(getQueryHistory()).toHaveLength(1);
      clearQueryHistory();
      expect(getQueryHistory()).toHaveLength(0);
    });
  });
});
