import { describe, expect, it } from 'vitest';
import { catalogSourceName } from './source';

describe('catalogSourceName', () => {
  it('uses sample data without a connection string', () => {
    expect(catalogSourceName({})).toBe('sample');
  });

  it('uses MongoDB when a connection string exists', () => {
    expect(catalogSourceName({ MONGODB_URI: 'mongodb://x' })).toBe('mongo');
  });

  it('can be forced back to sample data', () => {
    expect(catalogSourceName({ MONGODB_URI: 'mongodb://x', CATALOG_SOURCE: 'sample' })).toBe('sample');
  });
});
