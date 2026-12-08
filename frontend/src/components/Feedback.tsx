import type { ReactNode } from "react";
import { errorText } from "../apollo";

interface ErrorMessageProps {
  error: unknown;
  onRetry?: () => void;
}

interface EmptyProps {
  title: string;
  children: ReactNode;
}

// Loading, error and empty states shared by all pages
export const Loading = () => (
  <p role="status" className="py-16 text-center text-muted">Loading…</p>
);

export const ErrorMessage = ({ error, onRetry }: ErrorMessageProps) => (
  <div role="alert" className="rounded-lg bg-danger/10 px-4 py-3 text-danger">
    {errorText(error)}
    {onRetry && (
      <button onClick={onRetry} className="ml-3 font-semibold underline">Try again</button>
    )}
  </div>
);

export const Empty = ({ title, children }: EmptyProps) => (
  <div className="rounded-xl border border-dashed border-line px-4 py-14 text-center">
    <p className="text-lg font-semibold">{title}</p>
    <div className="mt-1 text-muted">{children}</div>
  </div>
);
