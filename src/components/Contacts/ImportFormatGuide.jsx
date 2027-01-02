const columns = ["name", "phone", "language", "status"];

const rows = [
  ["Siva", "919876543210", "Tamil", "Subscribed"],
  ["Kumar", "919812345678", "English", "Subscribed"],
  ["Priya", "919800000001", "Hindi", "Unsubscribed"],
  ["Anitha", "919800000002", "Tamil", "Subscribed"],
  ["Rahul", "919800000003", "English", "Subscribed"],
];

function ImportFormatGuide() {
  return (
    <details className="rounded-xl border border-[#DCE8E2] bg-[#F6FAF8] p-4 text-sm">
      <summary className="cursor-pointer font-bold text-[#07543A]">
        View import file format
      </summary>

      <p className="my-3 text-[#476158]">
        The first row must have these column names. name and phone are required.
      </p>

      <div className="max-h-40 overflow-auto rounded-lg border border-[#DCE8E2] bg-white">
        <table className="w-full whitespace-nowrap text-left">
          <thead className="sticky top-0 bg-[#C9F5D6]">
            <tr>
              {columns.map((c) => (
                <th key={c} className="px-3 py-2">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[1]} className="border-t border-[#DCE8E2]">
                {row.map((value, i) => (
                  <td key={columns[i]} className="px-3 py-2">
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export default ImportFormatGuide;
