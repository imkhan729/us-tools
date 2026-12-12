import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2, Shield,
  Percent, Calculator, Lightbulb, Copy, Check, DollarSign, TrendingUp, Scale,
} from "lucide-react";

// Contribution margin per unit = price - variable cost.
// Break-even units = fixed costs / contribution margin (rounded up,
// since you cannot sell a fraction of a unit). Revenue = units x price.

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
  { title: "Markup Calculator", path: "/finance/markup-calculator", icon: <DollarSign className="w-5 h-5" />, color: 152 },
  { title: "ROI Calculator", path: "/finance/online-roi-calculator", icon: <Calculator className="w-5 h-5" />, color: 217 },
  { title: "Percentage Calculator", path: "/math/online-percentage-calculator", icon: <Percent className="w-5 h-5" />, color: 45 },
];

export default function BreakEvenCalculator() {
  const [fixed, setFixed] = useState("10000");
  const [price, setPrice] = useState("50");
  const [variable, setVariable] = useState("30");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const { result, error } = useMemo(() => {
    if (!fixed.trim() || !price.trim() || !variable.trim())
      return { result: null, error: "Enter fixed costs, price per unit, and variable cost per unit." };
    const f = Number(fixed), p = Number(price), v = Number(variable);
    if (![f, p, v].every(Number.isFinite)) return { result: null, error: "All three values must be numbers." };
    if (f < 0) return { result: null, error: "Fixed costs cannot be negative." };
    if (p <= 0) return { result: null, error: "Price per unit must be greater than $0." };
    if (v < 0) return { result: null, error: "Variable cost per unit cannot be negative." };
    const contribution = p - v;
    if (contribution <= 0)
      return { result: null, error: "Price is at or below variable cost per unit, so every sale loses money and break-even is impossible. Raise the price or cut the variable cost." };
    const exactUnits = f / contribution;
    const units = Math.ceil(exactUnits);
    const revenue = units * p;
    const contributionRatio = (contribution / p) * 100;
    if (![exactUnits, units, revenue].every(Number.isFinite)) return { result: null, error: "Please check your numbers and try again." };
    return { result: { contribution, exactUnits, units, revenue, contributionRatio }, error: "" };
  }, [fixed, price, variable]);

  const copyResult = () => {
    if (!result) return;
    setCopyError("");
    navigator.clipboard.writeText(`Break-even: ${result.units.toLocaleString("en-US")} units (${money(result.revenue)} revenue) covers ${money(Number(fixed))} fixed costs at ${money(result.contribution)} contribution per unit.`)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => setCopyError("Copy failed — your browser blocked clipboard access."));
  };

  return (
    <Layout>
      <SEO
        title="Break-Even Calculator: Units & Revenue Needed | US Online Tools"
        description="Break-even calculator: enter fixed costs, price per unit and variable cost to find break-even units and revenue needed to cover all your costs. Free."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/finance" className="text-muted-foreground hover:text-foreground transition-colors">Finance &amp; Cost</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Break-Even Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-orange-500/10 text-orange-600 dark:text-orange-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Scale className="w-3.5 h-3.5" /> Finance &amp; Cost
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">
                Break-Even Calculator
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                How many units do you need to sell before you stop losing money? Enter your fixed costs, selling price, and variable cost per unit to find your break-even point in units and revenue.
              </p>
            </section>

            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Break-even units are rounded up — you cannot sell a fraction of a unit.</p>
              </div>
            </section>

            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 25 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Fixed Costs ÷ Contribution per Unit</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Fixed Costs ($)</label>
                    <input type="number" min="0" step="0.01" placeholder="10000" className="tool-calc-input w-full" value={fixed} onChange={e => setFixed(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Price per Unit ($)</label>
                    <input type="number" min="0" step="0.01" placeholder="50" className="tool-calc-input w-full" value={price} onChange={e => setPrice(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Variable Cost / Unit ($)</label>
                    <input type="number" min="0" step="0.01" placeholder="30" className="tool-calc-input w-full" value={variable} onChange={e => setVariable(e.target.value)} />
                  </div>
                </div>

                {error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{error}</div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Break-Even Units</div>
                    <div className="text-lg font-black text-orange-600 dark:text-orange-400">{result ? result.units.toLocaleString("en-US") : "--"}</div>
                    {result && result.exactUnits !== result.units && <div className="text-xs text-muted-foreground mt-0.5">exact: {result.exactUnits.toLocaleString("en-US", { maximumFractionDigits: 1 })}</div>}
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Break-Even Revenue</div>
                    <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">{result ? money(result.revenue) : "--"}</div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Contribution / Unit</div>
                    <div className="text-lg font-black text-blue-600 dark:text-blue-400">{result ? money(result.contribution) : "--"}</div>
                    {result && <div className="text-xs text-muted-foreground mt-0.5">{pct(result.contributionRatio)} of price</div>}
                  </div>
                </div>

                {result && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        Each unit contributes {money(result.contribution)} toward fixed costs, so selling {result.units.toLocaleString("en-US")} units ({money(result.revenue)} in revenue) covers your {money(Number(fixed))} of fixed costs. Every unit after that adds {money(result.contribution)} of profit, before tax.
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
                  ["Contribution margin", "Contribution per unit = price − variable cost. It is what each sale leaves to pay fixed costs like rent, salaries, and insurance. At a $50 price and $30 variable cost, contribution is $20 (40% of the price)."],
                  ["Break-even units", "Break-even units = fixed costs ÷ contribution per unit, rounded up. $10,000 ÷ $20 = exactly 500 units. Break-even revenue = units × price = $25,000."],
                  ["Fixed vs variable costs", "Fixed costs stay the same regardless of sales (rent, subscriptions, salaried staff). Variable costs rise with each unit (materials, shipping, card fees). Sorting costs correctly is the whole game — misclassifying one skews the break-even point."],
                ].map(([h, p], i) => (
                  <div key={h} className="flex gap-4">
                    <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">{i + 1}</div>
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
                  A small candle brand has <strong className="text-foreground">$10,000</strong> a month in fixed costs, sells candles at <strong className="text-foreground">$50</strong>, and each candle costs <strong className="text-foreground">$30</strong> in wax, jars, shipping, and fees. Contribution is $20, so break-even is $10,000 ÷ $20 = <strong className="text-foreground">500 candles a month</strong>, or $25,000 in revenue. Selling 600 candles would profit 100 × $20 = $2,000.
                </p>
                <ul className="space-y-2 ml-1">
                  {[
                    "Raising price $5 (to $55) drops break-even to 400 units — price is powerful leverage.",
                    "If price is at or below variable cost, no sales volume can break even.",
                    "Run it monthly and annually; fixed costs must match the same period as units.",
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
                <FaqItem q="How do I calculate the break-even point?" a="Break-even units = fixed costs ÷ (price − variable cost per unit). With $10,000 fixed, a $50 price, and $30 variable cost: $10,000 ÷ $20 = 500 units." />
                <FaqItem q="What counts as a fixed cost?" a="Costs that do not change with sales volume: rent, insurance, software subscriptions, salaried wages, and loan payments. Materials, packaging, shipping, and per-sale fees are variable." />
                <FaqItem q="What is contribution margin?" a="Price minus variable cost per unit — the amount each sale contributes toward fixed costs and then profit. A $50 price with $30 variable cost gives a $20 (40%) contribution margin." />
                <FaqItem q="Why is break-even rounded up?" a="You cannot sell a fraction of a unit, and rounding down would leave fixed costs not quite covered. The exact figure is shown under the result when it is not a whole number." />
                <FaqItem q="What if my price is below my variable cost?" a="Then every sale loses money and break-even is impossible at any volume. The calculator flags this — raise the price or reduce the per-unit cost first." />
              </div>
            </section>

            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Plan Your Pricing</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">Margin, markup, ROI, and discount calculators — free and instant.</p>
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
                <p className="text-sm text-muted-foreground">Your business numbers never leave your browser.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
