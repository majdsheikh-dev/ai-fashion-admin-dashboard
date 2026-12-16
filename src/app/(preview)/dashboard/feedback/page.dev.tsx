import { Operations } from "@/features/operations/page";
import { modules } from "@/config/navigation";
export const metadata = { title: modules.feedback.label + " · Dashboard preview" };
export default function Page() {
  return <Operations kind="feedback" />;
}
