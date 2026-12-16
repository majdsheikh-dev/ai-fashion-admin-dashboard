"use client";
import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { Toast } from "radix-ui";
import { CircleCheck, Info, X } from "lucide-react";
import { IconButton } from "./button";

type Notice = { message: string; tone?: "success" | "info" };
const ToastContext = createContext<((notice: Notice) => void) | null>(null);

export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error("Missing ToastProvider");
  return show;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<(Notice & { id: string }) | null>(null);
  const show = useCallback(
    (input: Notice) => setNotice({ ...input, id: crypto.randomUUID() }),
    [],
  );
  return (
    <ToastContext value={show}>
      <Toast.Provider duration={5000}>
        {children}
        {notice && (
          <Toast.Root
            key={notice.id}
            onOpenChange={(open) => {
              if (!open) setNotice(null);
            }}
            className="enter flex items-center gap-3 rounded-lg border bg-popover p-3 text-popover-foreground shadow-lg"
          >
            {notice.tone === "success" ? (
              <CircleCheck className="size-5 shrink-0 text-success" aria-hidden="true" />
            ) : (
              <Info className="size-5 shrink-0 text-info" aria-hidden="true" />
            )}
            <Toast.Title className="grow text-sm font-medium">{notice.message}</Toast.Title>
            <Toast.Close asChild>
              <IconButton label="Dismiss notification" className="size-8">
                <X />
              </IconButton>
            </Toast.Close>
          </Toast.Root>
        )}
        <Toast.Viewport className="fixed end-4 bottom-4 z-50 w-[calc(100%-2rem)] max-w-sm" />
      </Toast.Provider>
    </ToastContext>
  );
}
