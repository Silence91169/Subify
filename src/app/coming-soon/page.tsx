import Link from 'next/link'
import { ArrowLeft, Rocket } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function ComingSoonPage() {
  return (
    <main className="min-h-screen bg-[#09090b] text-white flex items-center justify-center p-6">
      <section className="max-w-xl text-center space-y-8 rounded-3xl border border-zinc-800 bg-zinc-950 p-10 shadow-2xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-500/10 text-purple-400">
          <Rocket className="h-8 w-8" />
        </div>
        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-purple-400">Under construction</p>
          <h1 className="text-5xl font-bold tracking-tight">Coming soon</h1>
          <p className="text-zinc-400">
            This optional feature is not available yet. Core subscription tracking remains available from the dashboard.
          </p>
        </div>
        <Button asChild className="rounded-xl">
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to dashboard
          </Link>
        </Button>
      </section>
    </main>
  )
}
