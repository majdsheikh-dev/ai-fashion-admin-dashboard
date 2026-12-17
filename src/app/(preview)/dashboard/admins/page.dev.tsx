import { Administration } from "@/features/administration/page";
import { modules } from "@/config/navigation";
export const metadata = { title: modules.admins.label + " · Dashboard preview" };
export default function Page() {
  return <Administration kind="admins" />;
}
