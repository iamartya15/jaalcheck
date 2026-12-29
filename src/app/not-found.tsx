
import Link from "next/link";
export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="font-display text-4xl font-semibold">Ye page nahi mila</h1>
      <p className="mt-2 muted">Link galat ho sakta hai. Waise, shak wala link check karna ho to yahi sahi jagah hai.</p>
      <Link href="/link-check" className="btn-primary mt-6">Link check kijiye</Link>
    </div>
  );
}
