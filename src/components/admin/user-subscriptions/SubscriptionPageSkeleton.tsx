export function SubscriptionPageSkeleton() {
  return (
    <div className="p-4 sm:p-6 space-y-6 bg-background min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <div className="space-y-2">
          <div className="h-7 bg-muted rounded w-48" />
          <div className="h-4 bg-muted rounded w-72" />
        </div>
        <div className="h-10 bg-muted rounded w-32" />
      </div>
      <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
        <table className="w-full divide-y divide-border">
          <thead className="bg-muted/40">
            <tr>
              {[1, 2, 3, 4, 5].map((i) => (
                <th key={i} className="px-6 py-3 text-left">
                  <div className="h-4 bg-muted rounded w-16" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-transparent">
            {[1, 2, 3, 4, 5].map((i) => (
              <tr key={i}>
                <td className="px-6 py-4">
                  <div className="h-4 bg-muted rounded w-2/3 mb-2" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </td>
                <td className="px-6 py-4">
                  <div className="h-4 bg-muted rounded w-20" />
                </td>
                <td className="px-6 py-4">
                  <div className="h-4 bg-muted rounded w-16" />
                </td>
                <td className="px-6 py-4">
                  <div className="h-5 bg-muted rounded w-16" />
                </td>
                <td className="px-6 py-4">
                  <div className="h-3 bg-muted rounded w-24" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
