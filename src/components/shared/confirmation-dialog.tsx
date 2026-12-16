"use client";
import type { ReactElement } from "react";
import { AlertDialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type ConfirmationProps = {
  trigger: ReactElement;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  destructive?: boolean;
};
export function ConfirmationDialog({
  confirmLabel,
  onConfirm,
  destructive,
  ...props
}: ConfirmationProps) {
  return (
    <AlertDialog {...props}>
      <Button variant={destructive ? "destructive" : "default"} onClick={onConfirm}>
        {confirmLabel}
      </Button>
    </AlertDialog>
  );
}
