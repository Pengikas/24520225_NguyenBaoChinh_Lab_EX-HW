export function ShowData({ data }) {
  if (!data) return null;
  return (
    <dl className="json-inspector">
      {Object.entries(data).map(([key, val]) => (
        <div key={key} className="data-row">
          <dt>{key}</dt>
          <dd>{String(val)}</dd>
        </div>
      ))}
    </dl>
  );
}
