import { LogIn } from "lucide-react";
import { AuthCard } from "@/features/auth/auth-card";
import { AuthForm } from "@/features/auth/auth-form";
export const metadata = { title: "Welcome back · Development preview" };
export default function Page() {
  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to your administration workspace."
      icon={LogIn}
    >
      <AuthForm mode="login" />
    </AuthCard>
  );
}
