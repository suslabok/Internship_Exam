import { type ReactNode, useEffect, useRef } from "react";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

// Uses the browser's own <dialog>, so the Esc key and keyboard focus already work
export default function Modal({ title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-xl bg-paper p-6 text-ink backdrop:bg-ink/60"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <h2 className="text-2xl font-bold wrap-anywhere">{title}</h2>
        <button onClick={onClose} className="font-medium text-brand hover:underline">Close</button>
      </div>
      {children}
    </dialog>
  );
}
