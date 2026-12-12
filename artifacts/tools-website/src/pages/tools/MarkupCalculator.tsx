import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2, Shield,
  Percent, Calculator, Lightbulb, Copy, Check, DollarSign, TrendingUp, Scale,
} from "lucide-react";

// Selling price = cost x (1 + markup%). Profit = price - cost.
// Margin = profit / price, so a 50% markup is only a 33.3% margin.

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
  { title: "Profit Margin Calculator", path: "/finance/profit-margin-calculator", icon: <TrendingUp className="w-5 h-5" />, color: 152 },
  { title: "Break-Even Calculator", path: "/finance/break-even-calculator", icon: <Scale className="w-5 h-5" />, color: 25 },
  { title: "Discount Calculator", path: "/finance/discount-calculator", icon: <Percent className="w-5 h-5" />, color: 340 },
  { title: "ROI Calculator", path: "/finance/online-roi-calculator", icon: <Calculator className="w-5 h-5" />, color: 217 },
];

const MARKUP_PRESETS = [25, 50, 100, 200];

export default function MarkupCalculator() {
  const [cost, setCost] = useState("40");
  const [markup, setMarkup] = useState("50");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const { result, error } = useMemo(() => {
    if (!cost.trim() || !markup.trim()) return { result: null, error: "Enter the product cost and your markup percentage." };
    const c = Number(cost), m = Number(markup);
    if (!Number.isFinite(c) || !Number.isFinite(m)) return { result: null, error: "Cost and markup must be numbers." };
    if (c <= 0) return { result: null, error: "Cost must be greater than $0." };
    if (m < -99) return { result: null, error: "Markup below -99% would make the price negative — check your number." };
    const price = c * (1 + m / 100);
    const profit = price - c;
    const margin = price > 0 ? (profit / price) * 100 : 0;
    if (![price, profit, margin].every(Number.isFinite)) return { result: null, error: "Please check your numbers and try again." };
    return { result: { price, profit, margin }, error: "" };
  }, [cost, markup]);

  const copyResult = () => {
    if (!result) return;
    setCopyError("");
    navigator.clipboard.writeText(`Markup: cost ${money(Number(cost))} + ${markup}% markup = ${money(result.price)} selling price (${money(result.profit)} profit, ${pct(result.margin)} margin).`)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => setCopyError("Copy failed — your browser blocked clipboard access."));
  };

  return (
    <Layout>
      <SEO
        title="Markup Calculator: Cost to Selling Price | US Online Tools"
        description="Markup calculator: enter product cost and markup percentage to get the selling price, profit per item and the equivalent gross margin. Free, no signup."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/finance" className="text-muted-foreground hover:text-foreground transition-colors">Finance &amp; Cost</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Markup Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <DollarSign className="w-3.5 h-3.5" /> Finance &amp; Cost
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">
                Markup Calculator
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Turn a product cost into a selling price. Enter what an item costs you and the markup percentage you want, and see the price, your profit per item, and the gross margin that markup really gives you.
              </p>
            </section>

            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Results update as you type — including the margin, so markup and margin never get confused.</p>
              </div>
            </section>

            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 152 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Cost + Markup = Selling Price</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Product Cost ($)</label>
                    <input type="number" min="0" step="0.01" placeholder="40" className="tool-calc-input w-full" value={cost} onChange={e => setCost(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Markup (%)</label>
                    <input type="number" step="1" placeholder="50" className="tool-calc-input w-full" value={markup} onChange={e => setMarkup(e.target.value)} />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="text-sm font-semibold text-muted-foreground">Common markups:</span>
                  {MARKUP_PRESETS.map(p => (
                    <button key={p} onClick={() => setMarkup(String(p))} className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-colors ${markup === String(p) ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground hover:text-foreground"}`}>
                      {p}%{p === 100 ? " (keystone)" : ""}
                    </button>
                  ))}
                </div>

                {error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{error}</div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Selling Price</div>
                    <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">{result ? money(result.price) : "--"}</div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Profit per Item</div>
                    <div className="text-lg font-black text-blue-600 dark:text-blue-400">{result ? money(result.profit) : "--"}</div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Gross Margin</div>
                    <div className="text-lg font-black text-amber-600 dark:text-amber-400">{result ? pct(result.margin) : "--"}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">profit as % of price</div>
                  </div>
                </div>

                {result && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        A {markup}% markup on a {money(Number(cost))} cost gives a {money(result.price)} price and {money(result.profit)} profit — but that is a {pct(result.margin)} margin, not {markup}%. Markup is measured on cost; margin is measured on the selling price, so margin is always the smaller number.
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
                  ["The formula", "Selling price = cost × (1 + markup ÷ 100). A $40 item with a 50% markup sells for $40 × 1.50 = $60, for $20 profit per item."],
                  ["Markup vs margin", "Markup divides profit by cost; margin divides profit by price. The same $20 profit on a $60 price is a 50% markup but only a 33.3% margin. Confusing the two is the most common pricing mistake — pricing for a \"50% margin\" using markup math leaves you short."],
                  ["Converting between them", "Margin = markup ÷ (100 + markup). Markup = margin ÷ (100 − margin). A 100% markup (keystone pricing, doubling the cost) equals a 50% margin; a 25% markup equals a 20% margin."],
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
                  A boutique buys a candle wholesale for <strong className="text-foreground">$12</strong> and applies a <strong className="text-foreground">100% markup</strong> (keystone). The shelf price is $24, profit is $12 per candle, and the gross margin is 50%. If the owner instead wanted a true 60% margin, the markup would need to be 150% and the price $30.
                </p>
                <ul className="space-y-2 ml-1">
                  {[
                    "Include shipping, packaging, and card fees in cost for a true markup.",
                    "Restaurants often mark up food cost 200–300% (a 67–75% margin) to cover labor and rent.",
                    "Use the profit margin calculator to work backward from revenue and cost.",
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
                <FaqItem q="How do I calculate markup?" a="Markup % = (selling price − cost) ÷ cost × 100. To set a price from a markup: price = cost × (1 + markup ÷ 100). A $40 cost with 50% markup prices at $60." />
                <FaqItem q="What is the difference between markup and margin?" a="Markup is profit as a percentage of cost; margin is profit as a percentage of the selling price. A 50% markup equals a 33.3% margin, and a 100% markup equals a 50% margin." />
                <FaqItem q="What markup gives a 50% margin?" a="A 100% markup — doubling the cost. Margin = markup ÷ (100 + markup), so 100 ÷ 200 = 50%." />
                <FaqItem q="What is keystone pricing?" a="Keystone pricing is a 100% markup: the selling price is exactly double the wholesale cost. It is a traditional retail rule of thumb and produces a 50% gross margin." />
                <FaqItem q="Can markup be over 100%?" a="Yes. A 200% markup triples the cost (price = cost × 3) for a 66.7% margin. Margin can never reach 100%, but markup has no ceiling." />
              </div>
            </section>

            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Price With Confidence</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">Check margins, break-even points, discounts, and ROI with our free finance calculators.</p>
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
                <p className="text-sm text-muted-foreground">Your costs and pricing never leave your browser.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
