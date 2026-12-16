import { Clock3 } from "lucide-react";
import { AuthStatusPage } from "@/features/auth/auth-card";

export const metadata = { title: "Session expired · Development preview" };
export default function Page() {
  return (
    <AuthStatusPage
      title="Session expired"
      description="Your session has ended. Sign in again to continue."
      icon={Clock3}
    />
  );
}
