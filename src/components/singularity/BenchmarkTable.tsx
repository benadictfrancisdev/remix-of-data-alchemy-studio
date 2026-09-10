const rows = [
  ["FIRST DECISION", "~60 SEC", "Sample workflow"],
  ["RAW DATA TRANSFER", "0 ROWS", "Browser-first statistics"],
  ["SUPPORTED INPUTS", "4+", "CSV · XLSX · JSON · SQL"],
  ["DECISION OUTPUT", "1 LINK", "Dashboard · report · actions"],
];

export default function BenchmarkTable() {
  return (
    <section className="singularity-section benchmark-section" aria-labelledby="benchmark-title">
      <div className="container mx-auto px-5 sm:px-6 max-w-6xl">
        <div className="singularity-section-heading">
          <p className="singularity-eyebrow">System profile</p>
          <h2 id="benchmark-title">Measured for the moment a decision is due.</h2>
        </div>
        <div className="benchmark-table-wrap">
          <table className="benchmark-table">
            <thead><tr><th scope="col">MEASURE</th><th scope="col">VALUE</th><th scope="col">METHOD</th></tr></thead>
            <tbody>{rows.map(([measure, value, method]) => (
              <tr key={measure}><th scope="row">{measure}</th><td>{value}</td><td>{method}</td></tr>
            ))}</tbody>
          </table>
          <p className="benchmark-note">Claims describe the current product workflow and privacy architecture; actual processing time varies by file size and device.</p>
        </div>
      </div>
    </section>
  );
}