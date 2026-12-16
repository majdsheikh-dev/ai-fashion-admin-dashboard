"use client";
import type { ReactElement, ReactNode } from "react";
import { Dialog as Modal, AlertDialog as Confirm } from "radix-ui";
import { X } from "lucide-react";
import { Button, IconButton } from "./button";

const overlay = "fixed inset-0 z-40 bg-scrim";
const panel =
  "fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[85dvh] max-w-md -translate-y-1/2 overflow-auto rounded-xl border bg-popover p-6 text-popover-foreground shadow-lg";

type DialogProps = {
  trigger: ReactElement;
  title: string;
  description: string;
  children?: ReactNode;
};

export function Dialog({ trigger, title, description, children }: DialogProps) {
  return (
    <Modal.Root>
      <Modal.Trigger asChild>{trigger}</Modal.Trigger>
      <Modal.Portal>
        <Modal.Overlay className={overlay} />
        <Modal.Content className={panel}>
          <Modal.Title className="pe-10 text-lg font-semibold">{title}</Modal.Title>
          <Modal.Description className="mt-2 mb-5 text-sm text-muted-foreground">
            {description}
          </Modal.Description>
          {children}
          <Modal.Close asChild>
            <IconButton label="Close dialog" className="absolute end-3 top-3">
              <X />
            </IconButton>
          </Modal.Close>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  );
}

export function AlertDialog({ trigger, title, description, children }: DialogProps) {
  return (
    <Confirm.Root>
      <Confirm.Trigger asChild>{trigger}</Confirm.Trigger>
      <Confirm.Portal>
        <Confirm.Overlay className={overlay} />
        <Confirm.Content className={panel}>
          <Confirm.Title className="text-lg font-semibold">{title}</Confirm.Title>
          <Confirm.Description className="mt-2 mb-5 text-sm text-muted-foreground">
            {description}
          </Confirm.Description>
          <div className="flex flex-wrap justify-end gap-3">
            <Confirm.Cancel asChild>
              <Button variant="outline">Cancel</Button>
            </Confirm.Cancel>
            <Confirm.Action asChild>{children}</Confirm.Action>
          </div>
        </Confirm.Content>
      </Confirm.Portal>
    </Confirm.Root>
  );
}
