import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-paper px-4 text-center">
      <h1 className="text-3xl font-extrabold tracking-tight">Page not found</h1>
      <Link href="/" className="btn-primary mt-6">Go home</Link>
    </div>
  );
}
