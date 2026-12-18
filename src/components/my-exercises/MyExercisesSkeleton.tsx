export default function MyExercisesSkeleton() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-pulse">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-muted shrink-0" />
            <div className="space-y-2">
              <div className="h-7 bg-muted rounded-lg w-48" />
              <div className="h-4 bg-muted rounded w-72" />
            </div>
          </div>
          <div className="h-16 w-full max-w-md rounded-2xl bg-surface border border-border" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-surface rounded-2xl p-4 border border-border h-28" />
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-surface rounded-2xl p-6 border border-border h-80" />
          <div className="bg-surface rounded-2xl p-6 border border-border h-80" />
        </div>

        <div className="bg-surface rounded-2xl p-6 border border-border space-y-4">
          <div className="h-6 bg-muted rounded w-40 mb-4" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-4 items-center p-4 rounded-xl border border-border">
              <div className="w-14 h-14 rounded-full bg-muted shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-muted rounded w-1/3" />
                <div className="h-3.5 bg-muted rounded w-1/2" />
              </div>
              <div className="w-24 h-9 rounded-full bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
