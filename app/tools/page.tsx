/* 自動で配った物。正本は ops/kit/tools（直すときは正本を直して deploy.py） */
import { ToolIndexScreen, indexMeta } from "@/components/tools/ToolScreen";

export const metadata = indexMeta();
export default function Page() {
  return <ToolIndexScreen />;
}
