interface AdminLocaleSkeletonProps {
  isCollapsed: boolean;
}

export default function AdminLocaleSkeleton({ isCollapsed }: AdminLocaleSkeletonProps) {
  return (
    <div className="fixed inset-0 z-[60] bg-background flex">
      <div
        className={`hidden lg:flex flex-shrink-0 bg-surface border-r border-border flex-col transition-all duration-300 ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        <div
          className={`h-16 border-b border-border flex items-center ${
            isCollapsed ? "px-4 justify-center" : "px-6"
          }`}
        >
          <div className={`h-6 bg-gray-200 dark:bg-slate-700 rounded-md ${isCollapsed ? "w-8" : "w-28"}`} />
        </div>
        <div className={`flex-1 space-y-2 py-6 ${isCollapsed ? "px-2" : "px-4"}`}>
          {Array.from({ length: 12 }).map((_, idx) => (
            <div
              key={idx}
              className={`flex items-center rounded-xl ${isCollapsed ? "justify-center py-2" : "px-4 py-3"}`}
            >
              <div className={`w-5 h-5 bg-gray-200 dark:bg-slate-700 rounded-md ${isCollapsed ? "" : "mr-3"}`} />
              {!isCollapsed && <div className="h-4 flex-1 bg-gray-200 dark:bg-slate-700 rounded-md" />}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="bg-surface h-16 px-6 flex items-center justify-between flex-shrink-0">
          <div className="h-5 w-40 bg-gray-200 dark:bg-slate-700 rounded-md" />
          <div className="flex items-center gap-3">
            <div className="h-8 w-24 bg-gray-200 dark:bg-slate-700 rounded-full" />
            <div className="h-8 w-8 bg-gray-200 dark:bg-slate-700 rounded-md" />
            <div className="h-8 w-8 bg-gray-200 dark:bg-slate-700 rounded-md" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="space-y-2">
            <div className="h-7 w-64 bg-gray-200 dark:bg-slate-700 rounded-md" />
            <div className="h-4 w-96 bg-gray-200 dark:bg-slate-700 rounded-md" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="bg-surface border border-border rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gray-200 dark:bg-slate-700 rounded-xl flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 bg-gray-200 dark:bg-slate-700 rounded-md" />
                    <div className="h-3 w-1/2 bg-gray-200 dark:bg-slate-700 rounded-md" />
                  </div>
                </div>
                <div className="h-3 w-full bg-gray-200 dark:bg-slate-700 rounded-md" />
                <div className="h-3 w-5/6 bg-gray-200 dark:bg-slate-700 rounded-md" />
                <div className="flex justify-end gap-2 pt-3 border-t border-border">
                  <div className="h-7 w-7 bg-gray-200 dark:bg-slate-700 rounded-md" />
                  <div className="h-7 w-7 bg-gray-200 dark:bg-slate-700 rounded-md" />
                  <div className="h-7 w-7 bg-gray-200 dark:bg-slate-700 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
