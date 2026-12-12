import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2, Shield,
  Percent, Calculator, Lightbulb, Copy, Check, DollarSign, TrendingUp, Scale,
} from "lucide-react";

// Gross profit = revenue - cost. Margin = profit / revenue x 100.
// Markup = profit / cost x 100 (always larger than margin when profitable).

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const pct = (n: number) => `${n.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-xl overflow-hidden bg-card hover:border-primary/40 transition-colors">
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between gap-4 p-5 text-left">
        <span className="text-base font-bold text-foreground leading-snug">{q}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} className="flex-shrink-0 text-primary">
          <ChevronDown className="w-5 h-5" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div key="answer" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
            <p className="px-5 pb-5 text-muted-foreground leading-relaxed border-t border-border pt-4">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const RELATED_TOOLS = [
  { title: "Markup Calculator", path: "/finance/markup-calculator", icon: <DollarSign className="w-5 h-5" />, color: 152 },
  { title: "Break-Even Calculator", path: "/finance/break-even-calculator", icon: <Scale className="w-5 h-5" />, color: 25 },
  { title: "ROI Calculator", path: "/finance/online-roi-calculator", icon: <Calculator className="w-5 h-5" />, color: 217 },
  { title: "Percentage Calculator", path: "/math/online-percentage-calculator", icon: <Percent className="w-5 h-5" />, color: 45 },
];

export default function ProfitMarginCalculator() {
  const [revenue, setRevenue] = useState("100");
  const [cost, setCost] = useState("60");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const { result, error } = useMemo(() => {
    if (!revenue.trim() || !cost.trim()) return { result: null, error: "Enter the revenue (selling price) and the cost." };
    const r = Number(revenue), c = Number(cost);
    if (!Number.isFinite(r) || !Number.isFinite(c)) return { result: null, error: "Revenue and cost must be numbers." };
    if (r <= 0) return { result: null, error: "Revenue must be greater than $0 — margin is profit divided by revenue." };
    if (c < 0) return { result: null, error: "Cost cannot be negative." };
    const profit = r - c;
    const margin = (profit / r) * 100;
    const markup = c > 0 ? (profit / c) * 100 : null;
    if (!Number.isFinite(profit) || !Number.isFinite(margin)) return { result: null, error: "Please check your numbers and try again." };
    return { result: { profit, margin, markup }, error: "" };
  }, [revenue, cost]);

  const copyResult = () => {
    if (!result) return;
    setCopyError("");
    navigator.clipboard.writeText(`Profit margin: revenue ${money(Number(revenue))} − cost ${money(Number(cost))} = ${money(result.profit)} gross profit, ${pct(result.margin)} margin${result.markup !== null ? `, ${pct(result.markup)} markup` : ""}.`)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => setCopyError("Copy failed — your browser blocked clipboard access."));
  };

  return (
    <Layout>
      <SEO
        title="Profit Margin Calculator: Margin & Markup | US Online Tools"
        description="Profit margin calculator: enter revenue and cost to get gross profit, profit margin percentage and markup percentage, with the difference explained."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/finance" className="text-muted-foreground hover:text-foreground transition-colors">Finance &amp; Cost</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Profit Margin Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <TrendingUp className="w-3.5 h-3.5" /> Finance &amp; Cost
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">
                Profit Margin Calculator
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Enter your revenue and cost to see gross profit, your profit margin percentage, and the equivalent markup — for a single product or a whole month of sales.
              </p>
            </section>

            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Margin and markup side by side, so the two are never confused.</p>
              </div>
            </section>

            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 152 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Revenue − Cost = Gross Profit</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Revenue / Selling Price ($)</label>
                    <input type="number" min="0" step="0.01" placeholder="100" className="tool-calc-input w-full" value={revenue} onChange={e => setRevenue(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Cost ($)</label>
                    <input type="number" min="0" step="0.01" placeholder="60" className="tool-calc-input w-full" value={cost} onChange={e => setCost(e.target.value)} />
                  </div>
                </div>

                {error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{error}</div>
                )}
                {result && result.profit < 0 && (
                  <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm font-bold text-red-700 dark:text-red-300">
                    Cost exceeds revenue — this is a loss of {money(Math.abs(result.profit))} before overhead.
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Gross Profit</div>
                    <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">{result ? money(result.profit) : "--"}</div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Profit Margin</div>
                    <div className="text-lg font-black text-blue-600 dark:text-blue-400">{result ? pct(result.margin) : "--"}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">profit as % of revenue</div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Markup</div>
                    <div className="text-lg font-black text-amber-600 dark:text-amber-400">{result && result.markup !== null ? pct(result.markup) : "--"}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">profit as % of cost</div>
                  </div>
                </div>

                {result && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        {result.profit >= 0
                          ? `You keep ${money(result.profit)} of every ${money(Number(revenue))} sold — a ${pct(result.margin)} margin. The same profit is a ${result.markup !== null ? pct(result.markup) : "—"} markup on cost, which is why markup always sounds bigger than margin.`
                          : `At this cost you lose ${money(Math.abs(result.profit))} on every ${money(Number(revenue))} sold. Raise the price or cut cost before overhead makes the loss larger.`}
                      </p>
                    </div>
                  </motion.div>
                )}

                <button onClick={copyResult} disabled={!result} className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl disabled:opacity-50 hover:-translate-y-0.5 transition-transform">
                  {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Result</>}
                </button>
                {copyError && <p className="text-sm font-medium text-red-500 mt-2">{copyError}</p>}
              </div>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">How It Works</h2>
              <div className="space-y-5">
                {[
                  ["Gross profit", "Gross profit = revenue − cost of goods sold. Selling a $100 item that cost $60 leaves $40 of gross profit, before rent, wages, and other overhead."],
                  ["Profit margin", "Margin = gross profit ÷ revenue × 100. $40 ÷ $100 = a 40% margin: you keep 40 cents of every sales dollar. Margin can never exceed 100%."],
                  ["Margin vs markup", "Markup = gross profit ÷ cost × 100, here $40 ÷ $60 = 66.7%. Same profit, two percentages. Accountants and investors talk margin; pricing from cost uses markup. To hit a target margin, price = cost ÷ (1 − margin)."],
                ].map(([h, p], i) => (
                  <div key={h} className="flex gap-4">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">{i + 1}</div>
                    <div>
                      <h4 className="font-bold text-foreground mb-1">{h}</h4>
                      <p className="text-muted-foreground text-sm leading-relaxed">{p}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">Worked Example</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed text-[15px]">
                <p>
                  An online store sells a jacket for <strong className="text-foreground">$100</strong> that cost <strong className="text-foreground">$60</strong> landed. Gross profit is $40, the margin is <strong className="text-foreground">40%</strong>, and the markup is 66.7%. If the store wants a 50% margin on that jacket, the price must be $60 ÷ (1 − 0.50) = $120 — not $90, which is what adding 50% markup would give.
                </p>
                <ul className="space-y-2 ml-1">
                  {[
                    "Gross margin excludes overhead; net margin subtracts every expense and tax.",
                    "Typical gross margins: groceries 20–30%, clothing 40–60%, software 70%+.",
                    "A negative margin means each sale loses money before overhead.",
                  ].map(item => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" /><span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Frequently Asked Questions</h2>
              <div className="space-y-3">
                <FaqItem q="How do I calculate profit margin?" a="Margin = (revenue − cost) ÷ revenue × 100. Revenue of $100 with $60 cost gives $40 profit and a 40% margin." />
                <FaqItem q="What is a good profit margin?" a="It depends on the industry. A 10% net margin is often called average, 20% good, and 5% thin — but gross margins run much higher: clothing often 40–60%, groceries 20–30%, software 70% or more." />
                <FaqItem q="What is the difference between margin and markup?" a="Margin divides profit by revenue; markup divides profit by cost. $40 profit on $100 revenue and $60 cost is a 40% margin but a 66.7% markup." />
                <FaqItem q="How do I price for a target margin?" a="Price = cost ÷ (1 − target margin). For a 40% margin on a $60 cost: $60 ÷ 0.60 = $100." />
                <FaqItem q="Can profit margin be over 100%?" a="No. Margin is profit as a share of revenue, so it tops out below 100% (at 100% only if cost is zero). Markup, measured on cost, can exceed 100%." />
              </div>
            </section>

            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Know Your Numbers</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">Markup, break-even, ROI, and discount calculators — free and instant.</p>
                <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary font-bold rounded-xl hover:-translate-y-0.5 transition-transform">
                  Explore All Tools <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <div className="sticky top-28 space-y-6">
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="text-lg font-black text-foreground tracking-tight mb-4">Related Tools</h3>
                <div className="space-y-2">
                  {RELATED_TOOLS.map(tool => (
                    <Link key={tool.path} href={tool.path} className="group flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-all">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white flex-shrink-0" style={{ background: `linear-gradient(135deg, hsl(${tool.color} 70% 55%), hsl(${tool.color} 75% 42%))` }}>{tool.icon}</div>
                      <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors leading-snug">{tool.title}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary ml-auto opacity-0 group-hover:opacity-100 transition-all" />
                    </Link>
                  ))}
                </div>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-black text-foreground tracking-tight">Private by Design</h3>
                </div>
                <p className="text-sm text-muted-foreground">Your revenue and cost figures never leave your browser.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
