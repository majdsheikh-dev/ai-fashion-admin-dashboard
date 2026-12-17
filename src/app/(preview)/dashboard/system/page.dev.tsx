import { Administration } from "@/features/administration/page";
import { modules } from "@/config/navigation";
export const metadata = { title: modules.system.label + " · Dashboard preview" };
export default function Page() {
  return <Administration kind="system" />;
}
