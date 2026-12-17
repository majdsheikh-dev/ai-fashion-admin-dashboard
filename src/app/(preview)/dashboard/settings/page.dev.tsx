import { Administration } from "@/features/administration/page";
import { modules } from "@/config/navigation";
export const metadata = { title: modules.settings.label + " · Dashboard preview" };
export default function Page() {
  return <Administration kind="settings" />;
}
