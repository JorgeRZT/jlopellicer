export function enhanceArticleTables(root: ParentNode) {
  root.querySelectorAll<HTMLElement>('.post-body').forEach((body) => {
    body.querySelectorAll('table').forEach((table) => {
      if (table.parentElement?.classList.contains('post-table')) return;
      const wrapper = document.createElement('div');
      wrapper.className = 'post-table';
      wrapper.tabIndex = 0;
      wrapper.setAttribute('role', 'region');
      wrapper.setAttribute('aria-label', body.dataset.tableLabel ?? '');
      table.before(wrapper);
      wrapper.append(table);

      const headers = Array.from(table.tHead?.rows[0]?.cells ?? []);
      const rows = Array.from(table.tBodies).flatMap((tbody) => Array.from(tbody.rows));
      const canStack = headers.length === 2 && table.tHead?.rows.length === 1 && !table.tFoot
        && [...headers, ...rows.flatMap((row) => Array.from(row.cells))]
          .every((cell) => cell.colSpan === 1 && cell.rowSpan === 1)
        && rows.every((row) => row.cells.length === headers.length);
      if (canStack) {
        wrapper.classList.add('post-table--stacked');
        table.setAttribute('role', 'table');
        table.tHead?.setAttribute('role', 'rowgroup');
        table.tHead?.rows[0].setAttribute('role', 'row');
        headers.forEach((header) => {
          header.scope = 'col';
          header.setAttribute('role', 'columnheader');
        });
        Array.from(table.tBodies).forEach((tbody) => tbody.setAttribute('role', 'rowgroup'));
        rows.forEach((row) => {
          row.setAttribute('role', 'row');
          Array.from(row.cells).forEach((cell, index) => {
            cell.dataset.label = headers[index].textContent ?? '';
            cell.setAttribute('role', cell.tagName === 'TH' ? 'rowheader' : 'cell');
          });
        });
      }

      const hint = document.createElement('p');
      hint.className = 'post-table-hint';
      hint.textContent = body.dataset.tableHint ?? '';
      wrapper.after(hint);
    });
  });
}
