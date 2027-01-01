import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { type ColumnProps, Table } from '.';

type Row = Record<string, string | number>;

const columns: ColumnProps[] = [
  { name: 'name', header: () => 'Name', cell: value => value, sortable: true },
  { name: 'stock', header: () => 'Stock', cell: value => value },
];

const makeRows = (count: number): Row[] =>
  Array.from({ length: count }, (_, i) => ({ id: `row-${i}`, name: `Item ${i + 1}`, stock: 1000 + i }));

const bodyRows = () => within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row');
const currentPage = () =>
  within(screen.getByRole('navigation', { name: 'Pagination' }))
    .getAllByRole('button')
    .find(button => button.getAttribute('aria-current') === 'page')?.textContent;

describe('Table', () => {
  test('"Previous page" goes back one page after the data shrinks', () => {
    const { rerender } = render(<Table columns={columns} data={makeRows(24)} defaultPageSize={8} />);
    fireEvent.click(screen.getByRole('button', { name: '3' }));

    rerender(<Table columns={columns} data={makeRows(16)} defaultPageSize={8} />);
    expect(currentPage()).toBe('2');

    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(currentPage()).toBe('1');
  });

  test('stays on the last page it showed when shrunk data grows back', () => {
    const { rerender } = render(<Table columns={columns} data={makeRows(24)} defaultPageSize={8} />);
    fireEvent.click(screen.getByRole('button', { name: '3' }));

    rerender(<Table columns={columns} data={makeRows(16)} defaultPageSize={8} />);
    rerender(<Table columns={columns} data={makeRows(24)} defaultPageSize={8} />);
    expect(currentPage()).toBe('2');
  });

  test('the page size select shows a defaultPageSize missing from pageSizeOptions', () => {
    render(<Table columns={columns} data={makeRows(24)} defaultPageSize={10} pageSizeOptions={[8, 16]} />);
    const select = screen.getByRole('combobox') as HTMLSelectElement;

    expect(select.value).toBe('10');
    expect([...select.options].map(option => option.value)).toEqual(['8', '10', '16']);
    expect(bodyRows()).toHaveLength(10);
  });

  test('search matches numeric columns', () => {
    render(<Table columns={columns} data={makeRows(24)} />);
    fireEvent.change(screen.getByPlaceholderText('Search…'), { target: { value: '1017' } });

    expect(bodyRows()).toHaveLength(1);
    expect(screen.getByText('Item 18')).toBeTruthy();
  });

  test('shows a row saying there are no records', () => {
    render(<Table columns={columns} data={[]} onRowAction={() => {}} />);
    const cell = screen.getByRole('cell', { name: 'No records' });

    expect(cell.getAttribute('colspan')).toBe('3');
  });

  test('shows a row saying nothing matches the search', () => {
    render(<Table columns={columns} data={makeRows(3)} />);
    fireEvent.change(screen.getByPlaceholderText('Search…'), { target: { value: 'nothing like this' } });

    expect(screen.getByRole('cell', { name: 'No matching records' })).toBeTruthy();
  });

  test('emptyMessage replaces the empty-state text', () => {
    render(<Table columns={columns} data={[]} emptyMessage="Nothing in stock" />);

    expect(screen.getByRole('cell', { name: 'Nothing in stock' })).toBeTruthy();
  });
});
