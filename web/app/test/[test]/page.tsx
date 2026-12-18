import { tests, type Test } from "@/data/bank";
import Assessment from "@/components/Assessment";
export const generateStaticParams = () => tests.map((test) => ({ test }));
export default async function Page({ params }: { params: Promise<{ test: Test }> }) {
  const { test } = await params;
  return <Assessment key={test} test={test} />;
}
