import { Mail } from "lucide-react";
import { AuthCard } from "@/features/auth/auth-card";
import { AuthForm } from "@/features/auth/auth-form";
export const metadata = { title: "Forgot password? · Development preview" };
export default function Page() {
  return (
    <AuthCard
      title="Forgot password?"
      description="Enter your work email to request a password reset."
      icon={Mail}
    >
      <AuthForm mode="forgot-password" />
    </AuthCard>
  );
}
