import { Download, FileSpreadsheet } from "lucide-react";
import StatusBadge from "../../components/wareiq/StatusBadge";

export default function ReportsTable({ reports, onDownload, onExportAll }) {
  return (
    <section className="overflow-hidden rounded-lg border border-border bg-surface shadow-sm">
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-textPrimary">Reports</h2>
          <p className="mt-1 text-sm text-textSecondary">Operational reports ready for review or export.</p>
        </div>
        <button type="button" onClick={onExportAll} className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 py-2.5 text-sm font-bold text-textPrimary transition hover:bg-background">
          <Download className="h-4 w-4" />
          Export All
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="bg-background text-xs uppercase tracking-normal text-textSecondary">
            <tr>
              <th className="border-b border-border px-4 py-3 font-bold">Report</th>
              <th className="border-b border-border px-4 py-3 font-bold">Type</th>
              <th className="border-b border-border px-4 py-3 font-bold">Owner</th>
              <th className="border-b border-border px-4 py-3 font-bold">Generated</th>
              <th className="border-b border-border px-4 py-3 font-bold">Status</th>
              <th className="border-b border-border px-4 py-3 text-right font-bold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {reports.map((report) => (
              <tr key={report.id} className="transition hover:bg-background">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                      <FileSpreadsheet className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-bold text-textPrimary">{report.name}</p>
                      <p className="text-xs text-textSecondary">{report.id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 font-semibold text-textPrimary">{report.type}</td>
                <td className="px-4 py-3 text-textSecondary">{report.owner}</td>
                <td className="px-4 py-3 text-textSecondary">{report.generatedAt}</td>
                <td className="px-4 py-3"><StatusBadge status={report.status} /></td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => onDownload?.(report)} className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-textSecondary transition hover:bg-background hover:text-textPrimary" aria-label="Download report" title="Download report">
                    <Download className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
