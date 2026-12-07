import { getQuotes } from "@/features/market/api";
import { WorkspaceShell } from "@/features/market/components/workspace-shell";
import "@/features/market/components/workspace.css";

export const dynamic = "force-dynamic";

// Bảng giá nằm ở layout nên giữ nguyên vị trí cuộn và chữ đang tìm khi đổi mã
export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <WorkspaceShell quotes={await getQuotes()}>{children}</WorkspaceShell>;
}
