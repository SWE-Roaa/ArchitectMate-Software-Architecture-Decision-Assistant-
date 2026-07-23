import { Link } from "wouter"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4 animate-in fade-in duration-500">
      <h1 className="text-8xl font-bold text-primary mb-4 font-serif tracking-tighter">404</h1>
      <h2 className="text-3xl font-semibold mb-3 tracking-tight">Page Not Found</h2>
      <p className="text-muted-foreground max-w-md mb-8 text-lg">
        The architectural blueprint you are looking for doesn't exist or has been moved.
      </p>
      <Link href="/">
        <Button size="lg" className="font-medium shadow-sm">Return to Dashboard</Button>
      </Link>
    </div>
  )
}
