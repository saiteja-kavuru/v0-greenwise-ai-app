import Link from "next/link"
import { ArrowUpRight, BarChart3, Camera, Check, Leaf, MessageCircle, Recycle, ShieldCheck, Sparkles, Target } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const capabilities = [
  { icon: Camera, eyebrow: "SEE", title: "Classify with context", text: "Upload an item and get a clear material category, disposal route, and practical next step." },
  { icon: MessageCircle, eyebrow: "ASK", title: "Think with EcoChat", text: "Ask everyday sustainability questions and get useful, grounded answers from your AI companion." },
  { icon: BarChart3, eyebrow: "MEASURE", title: "Track what changes", text: "Log habits, review carbon patterns, and turn small actions into a visible personal record." },
]

const principles = ["Private by design", "Evidence over guilt", "Progress over perfection"]

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-background">
      <header className="border-b border-border/70 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="GreenWise AI home">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Leaf aria-hidden="true" /></span>
            <span className="font-semibold tracking-tight">GreenWise <span className="text-primary">AI</span></span>
          </Link>
          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
            <Link href="/features" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Capabilities</Link>
            <Link href="/about" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Our approach</Link>
            <Link href="/contact" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Contact</Link>
            <Link href="/login"><Button variant="ghost">Sign in</Button></Link>
            <Link href="/register"><Button>Open your workspace <ArrowUpRight data-icon="inline-end" /></Button></Link>
          </nav>
          <Link href="/login" className="md:hidden"><Button size="sm" variant="outline">Sign in</Button></Link>
        </div>
      </header>

      <section className="relative border-b border-border/70 px-5 py-16 lg:px-8 lg:py-24">
        <div className="pointer-events-none absolute -right-40 -top-40 size-[34rem] rounded-full bg-accent/20 blur-3xl" />
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
          <div className="relative">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground"><Sparkles className="size-3.5 text-primary" /> Personal environmental intelligence</div>
            <h1 className="max-w-3xl text-balance text-5xl font-semibold tracking-[-0.055em] text-foreground sm:text-7xl">Make your next choice <span className="text-primary">count.</span></h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground">GreenWise AI turns the everyday work of living lighter into a simple, measurable practice — one item, habit, and question at a time.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row"><Link href="/register"><Button size="lg">Start with your footprint <ArrowUpRight data-icon="inline-end" /></Button></Link><Link href="/features"><Button size="lg" variant="outline">Explore capabilities</Button></Link></div>
            <div className="mt-12 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">{principles.map((item) => <span key={item} className="flex items-center gap-2"><Check className="size-4 text-primary" />{item}</span>)}</div>
          </div>
          <div className="relative rounded-[2rem] bg-primary p-3 shadow-2xl shadow-primary/20">
            <div className="rounded-[1.5rem] bg-card p-5 text-card-foreground sm:p-7">
              <div className="flex items-center justify-between border-b border-border pb-5"><div><p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">Your signal</p><p className="mt-2 text-2xl font-semibold">A clearer week</p></div><Target className="size-8 text-primary" /></div>
              <div className="grid grid-cols-2 gap-3 py-5"><Metric label="Items understood" value="—" /><Metric label="Carbon tracked" value="—" /></div>
              <div className="rounded-xl bg-secondary p-4"><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Recycle className="size-4" /></span><div><p className="text-sm font-medium">Your workspace is ready</p><p className="text-xs text-muted-foreground">Sign in to connect your real data.</p></div></div></div>
              <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 text-primary" /> Protected account data and authenticated insights</div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-20 lg:px-8 lg:py-28"><div className="mx-auto max-w-7xl"><div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">One workspace, three moves</p><h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">From uncertainty to a useful next action.</h2></div><div className="mt-12 grid gap-5 lg:grid-cols-3">{capabilities.map(({ icon: Icon, eyebrow, title, text }) => <Card key={title} className="border-border/80 bg-card shadow-none transition-all hover:-translate-y-1 hover:shadow-xl"><CardHeader><div className="flex items-center justify-between"><span className="text-xs font-semibold tracking-[0.2em] text-primary">{eyebrow}</span><Icon className="size-5 text-primary" /></div><CardTitle className="pt-8 text-2xl tracking-tight">{title}</CardTitle></CardHeader><CardContent><p className="leading-7 text-muted-foreground">{text}</p><Link href={eyebrow === "SEE" ? "/waste-classifier" : eyebrow === "ASK" ? "/eco-chat" : "/tracking"} className="mt-7 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">Open tool <ArrowUpRight className="size-4" /></Link></CardContent></Card>)}</div></div></section>

      <section className="bg-sidebar px-5 py-20 text-sidebar-foreground lg:px-8 lg:py-24"><div className="mx-auto flex max-w-7xl flex-col gap-8 lg:flex-row lg:items-end lg:justify-between"><div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-sidebar-primary">A calmer way to contribute</p><h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Better environmental decisions don&apos;t need a bigger lifestyle.</h2></div><Link href="/register"><Button variant="secondary" size="lg">Create free account <ArrowUpRight data-icon="inline-end" /></Button></Link></div></section>
    </main>
  )
}

function Metric({ label, value }: { label: string; value: string }) { return <div className="rounded-xl border border-border p-4"><p className="text-2xl font-semibold">{value}</p><p className="mt-1 text-xs text-muted-foreground">{label}</p></div> }
