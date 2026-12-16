import { describe, expect, it } from 'vitest';
import { currentMark } from './nav';

describe('currentMark', () => {
  it('marks a link on its own page', () => {
    expect(currentMark('/', '/')).toBe('page');
    expect(currentMark('/menu', '/menu')).toBe('page');
    expect(currentMark('/about', '/about')).toBe('page');
  });

  it('marks the menu inside a category and on a product', () => {
    expect(currentMark('/menu', '/menu/ready')).toBe('true');
    expect(currentMark('/menu', '/p/peas-carrots')).toBe('true');
  });

  it('leaves the other links alone', () => {
    expect(currentMark('/', '/menu')).toBeUndefined();
    expect(currentMark('/menu', '/')).toBeUndefined();
    expect(currentMark('/about', '/p/peas-carrots')).toBeUndefined();
    expect(currentMark('/menu', '/menus')).toBeUndefined();
  });

  it('marks nothing while the address is not known yet', () => {
    expect(currentMark('/', undefined)).toBeUndefined();
  });
});
