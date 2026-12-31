/* 自動で配った物。正本は ops/kit/tools（直すときは正本を直して deploy.py） */
import { ToolScreen, toolMeta } from "@/components/tools/ToolScreen";

export const metadata = toolMeta("unemployment");
export default function Page() {
  return <ToolScreen slug="unemployment" />;
}
