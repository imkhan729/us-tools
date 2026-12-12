import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2,
  Calculator, Lightbulb, Copy, Check, Ruler, Box, Layers, Hammer,
} from "lucide-react";

const fmt = (n: number, d = 2) =>
  Number.isFinite(n) ? n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d }) : "--";
const money = (n: number | null) => (n === null || !Number.isFinite(n) ? "--" : `$${fmt(n)}`);
const badPos = (v: string, l: string) =>
  v.trim() === "" ? `Enter ${l}.` : !Number.isFinite(Number(v)) || Number(v) <= 0 ? `${l} must be greater than 0.` : "";
const badOpt = (v: string, l: string) =>
  v.trim() !== "" && (!Number.isFinite(Number(v)) || Number(v) < 0) ? `${l} cannot be negative.` : "";
const badInt = (v: string, l: string) =>
  badPos(v, l) || (!Number.isInteger(Number(v)) ? `${l} must be a whole number.` : "");
const badWaste = (v: string) =>
  v.trim() === "" ? "Enter a waste percentage, or 0 for no extra."
  : !Number.isFinite(Number(v)) || Number(v) < 0 || Number(v) > 100 ? "Waste must be between 0% and 100%." : "";

function Field({ label, hint, ...props }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">{label}</label>
      <input type="number" min="0" step="any" className="tool-calc-input w-full" {...props} />
      {hint && <p className="text-xs text-muted-foreground mt-1.5">{hint}</p>}
    </div>
  );
}

function ResultBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="tool-calc-result text-center">
      <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">{label}</div>
      <div className={`text-lg font-black ${color}`}>{value}</div>
    </div>
  );
}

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
          <motion.div key="answer" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
            <p className="px-5 pb-5 text-muted-foreground leading-relaxed border-t border-border pt-4">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const RELATED_TOOLS = [
  { title: "Lumber Calculator", path: "/construction/lumber-calculator", icon: <Calculator className="w-5 h-5" />, color: 32 },
  { title: "Deck Calculator", path: "/construction/deck-area-calculator", icon: <Ruler className="w-5 h-5" />, color: 152 },
  { title: "Fence Post Concrete Calculator", path: "/construction/fence-post-concrete-calculator", icon: <Layers className="w-5 h-5" />, color: 25 },
  { title: "Length Converter", path: "/conversion/online-length-converter", icon: <Box className="w-5 h-5" />, color: 265 },
];

function useBoardFootCalc() {
  const [thicknessIn, setThicknessIn] = useState("2");
  const [widthIn, setWidthIn] = useState("8");
  const [length, setLength] = useState("10");
  const [lengthUnit, setLengthUnit] = useState<"ft" | "in">("ft");
  const [quantity, setQuantity] = useState("5");
  const [pricePerBf, setPricePerBf] = useState("3.50");

  const error = useMemo(() =>
    badPos(thicknessIn, "Thickness") || badPos(widthIn, "Width") ||
    badPos(length, "Length") || badInt(quantity, "Quantity") ||
    badOpt(pricePerBf, "Price per board foot"),
  [thicknessIn, widthIn, length, quantity, pricePerBf]);

  const result = useMemo(() => {
    if (error) return null;
    const t = Number(thicknessIn), w = Number(widthIn), qty = Number(quantity);
    const lengthFt = lengthUnit === "ft" ? Number(length) : Number(length) / 12;
    // BF = t(in) x w(in) x L(ft) / 12  =  t x w x L(in) / 144
    const bfPerBoard = (t * w * lengthFt) / 12;
    const totalBf = bfPerBoard * qty;
    const price = pricePerBf.trim() === "" ? null : Number(pricePerBf);
    if (![bfPerBoard, totalBf, lengthFt].every(Number.isFinite)) return null;
    return { bfPerBoard, totalBf, lengthFt, qty, t, w,
      cost: price === null ? null : totalBf * price,
      costPerBoard: price === null ? null : bfPerBoard * price };
  }, [error, thicknessIn, widthIn, length, lengthUnit, quantity, pricePerBf]);

  return { thicknessIn, setThicknessIn, widthIn, setWidthIn, length, setLength,
    lengthUnit, setLengthUnit, quantity, setQuantity, pricePerBf, setPricePerBf, result, error };
}

export default function BoardFootCalculator() {
  const calc = useBoardFootCalc();
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const r = calc.result;

  const copyResult = () => {
    if (!r) return;
    navigator.clipboard.writeText(`Board feet: ${r.qty} boards, ${r.t} x ${r.w} in x ${fmt(r.lengthFt)} ft = ${fmt(r.bfPerBoard)} BF/board, ${fmt(r.totalBf)} BF total${r.cost !== null ? `, est. cost ${money(r.cost)}` : ""}.`)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => {});
  };
  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => { setLinkCopied(true); setTimeout(() => setLinkCopied(false), 2000); })
      .catch(() => {});
  };

  return (
    <Layout>
      <SEO title="Board Foot Calculator: Thickness × Width × Length | US Online Tools" description="Board foot calculator: enter thickness, width and length to get board feet per board, total board feet and cost. Formula and worked example included." />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Board Foot Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-600 dark:text-green-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Hammer className="w-3.5 h-3.5" /> Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">Board Foot Calculator</h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">Work out board feet for any board size — rough-sawn hardwood, slabs or custom dimensions. Enter thickness, width and length, plus quantity and an optional price per board foot.</p>
            </section>

            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Results update as you type — sensible defaults are prefilled so you can see the format. No button needed.</p>
              </div>
            </section>

            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 28 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Board Foot Calculator</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <Field label="Thickness (inches)" placeholder="2" hint="Hardwood is often sold as 4/4 (1 in), 6/4 (1.5 in), 8/4 (2 in)." value={calc.thicknessIn} onChange={e => calc.setThicknessIn(e.target.value)} />
                  <Field label="Width (inches)" placeholder="8" value={calc.widthIn} onChange={e => calc.setWidthIn(e.target.value)} />
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Length Unit</label>
                    <div className="flex rounded-lg overflow-hidden border border-border">
                      <button onClick={() => calc.setLengthUnit("ft")} className={`flex-1 py-2.5 text-sm font-bold transition-colors ${calc.lengthUnit === "ft" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>Feet</button>
                      <button onClick={() => calc.setLengthUnit("in")} className={`flex-1 py-2.5 text-sm font-bold transition-colors ${calc.lengthUnit === "in" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>Inches</button>
                    </div>
                  </div>
                  <Field label={`Length (${calc.lengthUnit === "ft" ? "feet" : "inches"})`} placeholder={calc.lengthUnit === "ft" ? "10" : "120"} value={calc.length} onChange={e => calc.setLength(e.target.value)} />
                  <Field label="Quantity (boards)" placeholder="5" value={calc.quantity} onChange={e => calc.setQuantity(e.target.value)} />
                  <Field label="Price per Board Foot ($) — optional" placeholder="3.50" value={calc.pricePerBf} onChange={e => calc.setPricePerBf(e.target.value)} />
                </div>
                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <ResultBox label="Board Feet / Board" value={r ? fmt(r.bfPerBoard) : "--"} color="text-green-600 dark:text-green-400" />
                  <ResultBox label="Total Board Feet" value={r ? fmt(r.totalBf) : "--"} color="text-orange-600 dark:text-orange-400" />
                  <ResultBox label="Length (ft)" value={r ? fmt(r.lengthFt) : "--"} color="text-blue-600 dark:text-blue-400" />
                  <ResultBox label="Estimated Cost" value={r ? money(r.cost) : "--"} color="text-purple-600 dark:text-purple-400" />
                </div>
                {r && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">Each {r.t} x {r.w} in board at {fmt(r.lengthFt)} ft is {fmt(r.bfPerBoard)} board feet, so {r.qty} boards total {fmt(r.totalBf)} board feet{r.cost !== null ? ` — about ${money(r.cost)} at your price (${money(r.costPerBoard)} per board)` : ""}. One board foot equals 144 cubic inches of wood.</p>
                    </div>
                  </motion.div>
                )}
                <button onClick={copyResult} disabled={!r}
                  className="mt-4 w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:-translate-y-0.5 active:translate-y-0 transition-transform disabled:opacity-50">
                  {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Result</>}
                </button>
              </div>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">How It Works</h2>
              <div className="space-y-5">
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-green-500/10 text-green-600 dark:text-green-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">1</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Measure the Board</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Enter thickness and width in inches and length in feet or inches — use the toggle to match how you measured. For rough hardwood, use the nominal thickness the yard prices by (8/4 = 2 in).</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Board Foot Formula</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed"><code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Board feet = thickness (in) x width (in) x length (ft) / 12</code>, which is the same as thickness x width x length (in) / 144. One board foot is 144 cubic inches.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Total and Cost</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Multiply board feet per board by quantity for the total, then by your price per board foot for the estimated cost. Yards often round board feet up to the next whole number per board — check their policy.</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-green-500/5 border border-green-500/15">
                <h2 className="font-black text-foreground mb-2">Worked Example</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">Five boards, 2 in thick x 8 in wide x 10 ft long: each is 2 x 8 x 10 / 12 = <strong className="text-foreground">13.33 board feet</strong>, totaling <strong className="text-foreground">66.67 board feet</strong>. At $3.50 per board foot that is <strong className="text-foreground">$233.33</strong>.</p>
              </div>
              <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/15">
                <h2 className="font-black text-foreground mb-2">Assumptions</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">Dimensions are taken as entered — for nominal lumber (2x6 etc.) enter the nominal 2 x 6, not the actual 1.5 x 5.5, to match industry pricing. Some yards round each board up to the next board foot or half board foot, which raises the billed total.</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Frequently Asked Questions</h2>
              <div className="space-y-3">
                <FaqItem q="What is a board foot?" a="A unit of lumber volume: a board 12 inches wide, 12 inches long and 1 inch thick \u2014 144 cubic inches. Any combination with the same volume, like 6 in wide x 2 ft long x 1 in thick, is also one board foot." />
                <FaqItem q="How do I calculate board feet from inches?" a="Multiply thickness (in) x width (in) x length (in), then divide by 144. With length in feet, divide by 12 instead. Both give the same answer." />
                <FaqItem q="What do 4/4, 6/4 and 8/4 mean?" a="Quarter-inch thickness notation for hardwood: 4/4 is 1 inch, 6/4 is 1.5 inches and 8/4 is 2 inches nominal, before surfacing." />
                <FaqItem q="Why does the yard bill more board feet than I calculated?" a="Many yards round each board up to the next whole or half board foot and measure width at the widest point. Ask how they tally before ordering a large stack." />
              </div>
            </section>

            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Need More Construction Calculators?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">Explore free tools for concrete, gravel, mulch, drywall and more — all free, all instant, no signup.</p>
                <Link href="/category/construction" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary font-bold rounded-xl hover:-translate-y-0.5 transition-transform">
                  Explore Construction Tools <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <div className="sticky top-28 space-y-6">
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="text-lg font-black text-foreground tracking-tight mb-4">Related Tools</h3>
                <div className="space-y-2">
                  {RELATED_TOOLS.map((tool) => (
                    <Link key={tool.path} href={tool.path} className="group flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-all">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white flex-shrink-0"
                        style={{ background: `linear-gradient(135deg, hsl(${tool.color} 70% 55%), hsl(${tool.color} 75% 42%))` }}>
                        {tool.icon}
                      </div>
                      <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors leading-snug">{tool.title}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary ml-auto opacity-0 group-hover:opacity-100 transition-all" />
                    </Link>
                  ))}
                </div>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="text-lg font-black text-foreground tracking-tight mb-2">Share This Tool</h3>
                <p className="text-sm text-muted-foreground mb-4">Help someone else plan their project quantities.</p>
                <button onClick={copyLink} className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:-translate-y-0.5 active:translate-y-0 transition-transform">
                  {linkCopied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Link</>}
                </button>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="text-lg font-black text-foreground tracking-tight mb-4">Good to Know</h3>
                <ul className="space-y-2.5">
                  {["US units first — feet and inches", "Estimates only; confirm before ordering", "Free, no signup, runs in your browser"].map((t) => (
                    <li key={t} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" /> {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
