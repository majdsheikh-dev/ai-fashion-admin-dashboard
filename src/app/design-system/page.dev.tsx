import { notFound } from "next/navigation";
import { appName } from "@/config/public";
import { Showcase } from "./showcase";

export default function DesignSystemPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Showcase appName={appName} />;
}
