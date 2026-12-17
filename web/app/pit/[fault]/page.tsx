import Robot from "@/components/Robot";
import { slug } from "@/data/faults";
export const generateStaticParams = () => slug.map((fault) => ({ fault }));
export default async function Page({ params }: { params: Promise<{ fault: string }> }) {
  const { fault } = await params;
  return <Robot key={fault} fault={fault} />;
}
