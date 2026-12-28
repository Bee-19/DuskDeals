// Auth pages: each page wraps its content in <AuthCard> (src/components/ui/AuthCard.tsx),
// which gives the peach background + white card. Until then the to-do card is shown on peach.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-tint">{children}</div>;
}
