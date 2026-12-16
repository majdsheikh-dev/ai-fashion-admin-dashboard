import { ShieldX } from "lucide-react";
import { AuthStatusPage } from "@/features/auth/auth-card";

export const metadata = { title: "Access denied · Development preview" };
export default function Page() {
  return (
    <AuthStatusPage
      title="Access denied"
      description="You need permission to open this page. Contact your administrator if you need access."
      icon={ShieldX}
    />
  );
}
