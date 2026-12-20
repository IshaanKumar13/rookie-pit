import { labs } from "@/data/exercises";
import { Lab } from "@/components/course/Lab";
export const generateStaticParams = () => labs.map((l) => ({ challenge: l.id }));
export default async function Page({ params }: { params: Promise<{ challenge: string }> }) {
  return <Lab id={(await params).challenge} />;
}
