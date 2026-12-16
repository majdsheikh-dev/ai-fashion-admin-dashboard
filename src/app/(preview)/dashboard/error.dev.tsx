"use client";
import { ErrorState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";

export default function ModuleError({ retry }: { retry: () => void }) {
  return (
    <ErrorState
      title="Module unavailable"
      description="This preview could not be loaded."
      action={<Button onClick={retry}>Try again</Button>}
    />
  );
}
