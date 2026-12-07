import { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info, ShieldAlert } from "lucide-react";

export function PolicySection({
  id,
  number,
  title,
  children,
}: {
  id: string;
  number: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 space-y-3.5">
      <div className="flex items-center gap-3 pb-2 border-b border-border/70">
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-primary-soft text-primary border border-primary-soft-border text-xs font-extrabold shrink-0">
          {number}
        </span>
        <h2 className="text-lg sm:text-xl font-bold text-foreground tracking-tight">
          {title}
        </h2>
      </div>
      <div className="space-y-3 text-muted-foreground leading-relaxed">
        {children}
      </div>
    </section>
  );
}

export function PolicySubSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2 pt-1">
      <h3 className="text-sm sm:text-base font-bold text-foreground">
        {title}
      </h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

export function PolicyList({
  items,
}: {
  items: { label?: string; text: ReactNode }[];
}) {
  return (
    <ul className="space-y-2 pl-1">
      {items.map((item, idx) => (
        <li key={idx} className="flex items-start gap-2.5">
          <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-2" />
          <span>
            {item.label && (
              <strong className="font-semibold text-foreground">
                {item.label}:{" "}
              </strong>
            )}
            {item.text}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function PolicyCallout({
  variant = "info",
  title,
  children,
}: {
  variant?: "info" | "warning" | "success" | "primary";
  title?: string;
  children: ReactNode;
}) {
  const styles = {
    info: {
      box: "bg-secondary-soft/70 border-secondary-soft-border text-foreground",
      icon: <Info className="w-4 h-4 text-secondary shrink-0 mt-0.5" />,
    },
    warning: {
      box: "bg-warning-soft/80 border-warning-border text-foreground",
      icon: <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />,
    },
    success: {
      box: "bg-success-soft/80 border-success-border text-foreground",
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />,
    },
    primary: {
      box: "bg-primary-soft/80 border-primary-soft-border text-foreground",
      icon: <AlertCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />,
    },
  }[variant];

  return (
    <div className={`rounded-xl border p-4 flex items-start gap-3 text-xs sm:text-sm ${styles.box}`}>
      {styles.icon}
      <div className="space-y-1 min-w-0">
        {title && <p className="font-bold text-foreground">{title}</p>}
        <div className="text-muted-foreground leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

export function PolicyTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-left border-collapse text-xs sm:text-sm">
        <thead>
          <tr className="bg-muted/70 border-b border-border">
            {headers.map((header, idx) => (
              <th
                key={idx}
                className="px-4 py-3 font-bold text-foreground whitespace-nowrap"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row, rIdx) => (
            <tr key={rIdx} className="hover:bg-muted/30 transition-colors">
              {row.map((cell, cIdx) => (
                <td key={cIdx} className="px-4 py-3 align-top text-muted-foreground">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
