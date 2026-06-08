import React from 'react';

const TableWrapper = ({ headers, children, className = '' }) => {
  return (
    <div className={`w-full overflow-x-auto rounded-xl border border-border bg-surface ${className}`}>
      <table className="w-full text-left border-collapse">
        <thead>
          {headers && headers.length > 0 && (
            <tr className="bg-background/50 border-b border-border">
              {headers.map((header, index) => (
                <th key={index} className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">
                  {header}
                </th>
              ))}
            </tr>
          )}
        </thead>
        <tbody className="divide-y divide-border">
          {children}
        </tbody>
      </table>
    </div>
  );
};

export default TableWrapper;
