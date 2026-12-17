import { lessons } from "@/data/curriculum";
import { tracks } from "@/data/types";
import { Study } from "@/components/course/Study";
export const generateStaticParams = () =>
  lessons.map((l) => ({ track: tracks[l.track].slug, lesson: l.id }));
export default async function Page({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson } = await params;
  return <Study key={lesson} id={lesson} />;
}
