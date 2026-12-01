import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import InventoryView from '../../src/views/InventoryView.jsx';

const item = { id: 'feed-a', name: 'Layer mash', category: 'Feed', unit: 'kg', openingStock: 100, unitCost: 60 };

function props(inventory, onAddMove) {
  return {
    inventory,
    moves: [],
    onAddMove,
    onAddItem: vi.fn(),
    onUpdateItem: vi.fn(),
    onRemoveItem: vi.fn(),
    onUpdateMove: vi.fn(),
    onRemoveMove: vi.fn(),
    getExpenseUnitCost: vi.fn(),
  };
}

function submitConsumption(container) {
  fireEvent.click(screen.getByRole('button', { name: 'I used stock' }));
  const form = container.querySelectorAll('form')[1];
  fireEvent.change(form.querySelector('input[type="number"]'), { target: { value: '10' } });
  fireEvent.submit(form);
}

describe('Inventory selection follows available items', () => {
  it('saves against the first newly added item without requiring the user to reselect it', () => {
    const onAddMove = vi.fn();
    const { container, rerender } = render(<InventoryView {...props([], onAddMove)} />);
    rerender(<InventoryView {...props([item], onAddMove)} />);
    submitConsumption(container);
    expect(onAddMove).toHaveBeenCalledWith(expect.objectContaining({ itemId: item.id, quantity: 10, transactionType: 'consumption' }));
  });

  it('falls back to an existing item if the selected item is removed', () => {
    const onAddMove = vi.fn();
    const replacement = { ...item, id: 'feed-b', name: 'Dairy meal' };
    const { container, rerender } = render(<InventoryView {...props([item, replacement], onAddMove)} />);
    rerender(<InventoryView {...props([replacement], onAddMove)} />);
    submitConsumption(container);
    expect(onAddMove).toHaveBeenCalledWith(expect.objectContaining({ itemId: replacement.id }));
  });
});
