import { fireEvent, screen, waitFor } from '@testing-library/vue';
import axe from 'axe-core';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Habit } from '@/api/habits';
import { addDays, dayOf } from '@/lib/streaks';
import { renderApp } from '@/testing/renderApp';

vi.mock('@/api/auth', () => ({
  authApi: {
    watch: async (onChange: (user: object) => void) =>
      onChange({ id: '7', email: 'lina@example.com', name: 'Lina', isGuest: false }),
  },
}));
const api = vi.hoisted(() => ({ list: vi.fn(), mark: vi.fn(), save: vi.fn() }));
vi.mock('@/api/habits', () => ({ habitsApi: api }));

const today = dayOf(new Date());
const READ: Habit = {
  id: 'h1',
  name: 'Read',
  colour: 1,
  goal: 7,
  days: new Set([addDays(today, -1), addDays(today, -2)]),
};

beforeEach(() => {
  api.list.mockResolvedValue([READ]);
});

describe('today', () => {
  it('marks a habit at once, and its streak grows', async () => {
    api.mark.mockReturnValue(new Promise(() => undefined));
    const { container } = await renderApp('/app');
    expect(await screen.findByText('2 days')).toBeTruthy();
    const { violations } = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    expect(violations.map(({ id, nodes }) => [id, nodes[0]?.html])).toEqual([]);
    await fireEvent.click(screen.getByRole('checkbox', { name: 'Read' }));
    expect(await screen.findByText('3 days')).toBeTruthy();
    expect(screen.getByRole('status').textContent.trim()).toBe('All of it. The fire is roaring.');
  });

  it('takes it back when it couldn’t be saved, and says so', async () => {
    api.mark.mockRejectedValue(new TypeError('Failed to fetch'));
    await renderApp('/app');
    await fireEvent.click(await screen.findByRole('checkbox', { name: 'Read' }));
    expect(await screen.findByText(/^That didn’t save/)).toBeTruthy();
    await waitFor(() =>
      expect(screen.getByRole('checkbox', { name: 'Read' }).getAttribute('aria-checked')).toBe('false'),
    );
  });

  it('adds a habit for some days of the week', async () => {
    api.save.mockResolvedValue(undefined);
    await renderApp('/app');
    await fireEvent.click(await screen.findByRole('button', { name: 'New habit' }));
    await fireEvent.update(await screen.findByLabelText(/^What will you do/), ' Swim ');
    await fireEvent.click(screen.getByRole('radio', { name: '3' }));
    expect(await screen.findByText('3 days a week')).toBeTruthy();
    await fireEvent.click(screen.getByRole('button', { name: 'Save the habit' }));
    await waitFor(() => expect(api.save).toHaveBeenCalledWith({ name: 'Swim', colour: 1, goal: 3, id: undefined }));
  });
});
