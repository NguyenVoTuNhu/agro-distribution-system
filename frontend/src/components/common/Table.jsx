export function Table({ columns, data }) {
  return (
    <table>
      <thead>
        <tr>{columns.map((col) => <th key={col.key}>{col.title}</th>)}</tr>
      </thead>
      <tbody>
        {data.map((row) => (
          <tr key={row.id}>
            {columns.map((col) => <td key={col.key}>{row[col.dataIndex]}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
