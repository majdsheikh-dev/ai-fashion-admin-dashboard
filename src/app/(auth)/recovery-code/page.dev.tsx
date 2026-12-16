import { KeyRound } from "lucide-react";
import { AuthCard } from "@/features/auth/auth-card";
import { AuthForm } from "@/features/auth/auth-form";
export const metadata = { title: "Use a recovery code · Development preview" };
export default function Page() {
  return (
    <AuthCard
      title="Use a recovery code"
      description="Enter one unused code from your saved recovery codes."
      icon={KeyRound}
    >
      <AuthForm mode="recovery-code" />
    </AuthCard>
  );
}
