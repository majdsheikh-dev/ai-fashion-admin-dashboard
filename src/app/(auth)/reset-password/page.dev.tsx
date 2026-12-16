import { LockKeyhole } from "lucide-react";
import { AuthCard } from "@/features/auth/auth-card";
import { AuthForm } from "@/features/auth/auth-form";
export const metadata = { title: "Set a new password · Development preview" };
export default function Page() {
  return (
    <AuthCard
      title="Set a new password"
      description="Choose a unique passphrase for your account."
      icon={LockKeyhole}
    >
      <AuthForm mode="reset-password" />
    </AuthCard>
  );
}
