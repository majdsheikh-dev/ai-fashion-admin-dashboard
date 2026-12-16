import { Smartphone } from "lucide-react";
import { AuthCard } from "@/features/auth/auth-card";
import { AuthForm } from "@/features/auth/auth-form";
export const metadata = { title: "Two-step verification · Development preview" };
export default function Page() {
  return (
    <AuthCard
      title="Two-step verification"
      description="Enter the six-digit code from your authenticator app."
      icon={Smartphone}
    >
      <AuthForm mode="mfa" />
    </AuthCard>
  );
}
