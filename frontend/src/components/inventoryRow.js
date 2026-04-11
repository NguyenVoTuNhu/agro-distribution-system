export function inventoryRow(item) {
  return `
    <tr>
      <td>${item.id}</td>
      <td>${item.name}</td>
      <td>${item.location}</td>
      <td>${item.quantity}</td>
      <td><span class="badge ${item.status === 'Thiếu' ? 'bg-danger' : item.status === 'Ít' ? 'bg-warning text-dark' : 'bg-success'}">${item.status}</span></td>
    </tr>
  `;
}
