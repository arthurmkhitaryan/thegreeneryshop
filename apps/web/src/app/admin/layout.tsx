import { Protected } from "@/components/auth/Protected";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Protected adminOnly>{children}</Protected>;
}
