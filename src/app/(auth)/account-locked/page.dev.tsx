import { LockKeyhole } from "lucide-react";
import { AuthStatusPage } from "@/features/auth/auth-card";

export const metadata = { title: "Account temporarily locked · Development preview" };
export default function Page() {
  return (
    <AuthStatusPage
      title="Account temporarily locked"
      description="Try again later or contact your administrator for help."
      icon={LockKeyhole}
    />
  );
}
