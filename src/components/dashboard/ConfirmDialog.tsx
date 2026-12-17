"use client";

import { AlertTriangle, Info, LoaderCircle } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import Modal from "@/components/dashboard/Modal";
import {
  dangerButtonClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import { cn } from "@/lib/format";

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "default";
  onConfirm: () => void | Promise<void>;
};

export default function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "default",
  onConfirm,
}: ConfirmDialogProps) {
  const [pending, setPending] = useState(false);

  const requestClose = () => {
    if (!pending) onOpenChange(false);
  };

  const handleConfirm = async () => {
    if (pending) return;
    setPending(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={requestClose}
      title={title}
      size="sm"
      closeOnBackdrop={!pending}
      hideCloseButton={pending}
      footer={
        <>
          <button
            type="button"
            data-autofocus
            onClick={requestClose}
            disabled={pending}
            className={cn(secondaryButtonClass, "w-full sm:w-auto")}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={pending}
            className={cn(
              variant === "danger" ? dangerButtonClass : primaryButtonClass,
              "w-full sm:w-auto",
            )}
          >
            {pending ? (
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : null}
            {pending ? "Working…" : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-2xl ring-1 ring-inset",
            variant === "danger"
              ? "bg-rose-50 text-rose-600 ring-rose-100"
              : "bg-brand-50 text-brand-600 ring-brand-100",
          )}
        >
          {variant === "danger" ? (
            <AlertTriangle className="size-5" aria-hidden="true" />
          ) : (
            <Info className="size-5" aria-hidden="true" />
          )}
        </span>
        <div className="min-w-0 text-sm leading-relaxed text-slate-600">
          {description}
        </div>
      </div>
    </Modal>
  );
}
