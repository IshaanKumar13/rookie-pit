import { base } from "@/data/versions";
export default function Missing() {
  return (
    <section className="sheet narrow">
      <h1>Page not found</h1>
      <p>
        Check the address. This course lives under <code>{base}/</code>.
      </p>
      <a href={base + "/"}>Return home</a>
    </section>
  );
}
