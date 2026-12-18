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
    <section
      id={id}
      className="scroll-mt-20 pt-7 first:pt-0 border-t border-border/60 first:border-t-0 space-y-3.5"
    >
      <h2 className="text-lg sm:text-[19px] font-semibold text-foreground tracking-tight">
        <span className="text-muted-foreground font-medium mr-2">{number}.</span>
        {title}
      </h2>
      <div className="space-y-3 text-muted-foreground leading-7">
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
    <div className="space-y-2 pt-1.5">
      <h3 className="text-sm sm:text-[15px] font-semibold text-foreground">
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
          <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 shrink-0 mt-2.5" />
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
      border: "border-l-secondary",
      icon: <Info className="w-4 h-4 text-secondary shrink-0 mt-0.5" />,
    },
    warning: {
      border: "border-l-amber-500",
      icon: <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />,
    },
    success: {
      border: "border-l-emerald-500",
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />,
    },
    primary: {
      border: "border-l-primary",
      icon: <AlertCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />,
    },
  }[variant];

  return (
    <div
      className={`rounded-r-lg border border-border border-l-2 bg-muted/35 p-4 flex items-start gap-3 text-xs sm:text-sm ${styles.border}`}
    >
      {styles.icon}
      <div className="space-y-1 min-w-0">
        {title && <p className="font-semibold text-foreground">{title}</p>}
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
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-left border-collapse text-xs sm:text-sm">
        <thead>
          <tr className="bg-muted/40 border-b border-border">
            {headers.map((header, idx) => (
              <th
                key={idx}
                className="px-4 py-2.5 font-semibold text-foreground whitespace-nowrap"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row, rIdx) => (
            <tr key={rIdx}>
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
