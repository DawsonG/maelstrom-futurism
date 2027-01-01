import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { type ColumnProps, Table } from '.';

type Row = Record<string, string | number>;

const columns: ColumnProps[] = [
  { name: 'name', header: () => 'Name', cell: value => value, sortable: true },
  { name: 'stock', header: () => 'Stock', cell: value => value },
];

const checkboxColumns: ColumnProps[] = [
  columns[0],
  { name: 'pick', header: () => 'Pick', cell: (_, row) => <input type="checkbox" aria-label={`Pick ${row.name}`} /> },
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

  test.each([
    { keyedBy: 'its position in data', getRowKey: undefined },
    { keyedBy: 'getRowKey', getRowKey: (row: Row) => row.id },
  ])('a row keeps its cell state when sorted, keyed by $keyedBy', ({ getRowKey }) => {
    const data = [
      { id: 'a', name: 'Alpha' },
      { id: 'b', name: 'Bravo' },
    ];
    render(<Table columns={checkboxColumns} data={data} getRowKey={getRowKey} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Pick Alpha' }));

    fireEvent.click(screen.getByRole('columnheader', { name: /^Name/ }));
    fireEvent.click(screen.getByRole('columnheader', { name: /^Name/ }));

    expect((screen.getByRole('checkbox', { name: 'Pick Alpha' }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole('checkbox', { name: 'Pick Bravo' }) as HTMLInputElement).checked).toBe(false);
  });

  test('getRowKey keeps a row its cell state when data is replaced', () => {
    const alpha = { id: 'a', name: 'Alpha' };
    const bravo = { id: 'b', name: 'Bravo' };
    const getRowKey = (row: Row) => row.id;
    const { rerender } = render(<Table columns={checkboxColumns} data={[alpha, bravo]} getRowKey={getRowKey} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Pick Bravo' }));

    rerender(<Table columns={checkboxColumns} data={[bravo]} getRowKey={getRowKey} />);
    expect((screen.getByRole('checkbox', { name: 'Pick Bravo' }) as HTMLInputElement).checked).toBe(true);
  });
});
