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
  { title: "Board Foot Calculator", path: "/construction/board-foot-calculator", icon: <Calculator className="w-5 h-5" />, color: 32 },
  { title: "Deck Calculator", path: "/construction/deck-area-calculator", icon: <Ruler className="w-5 h-5" />, color: 152 },
  { title: "Concrete Calculator", path: "/construction/concrete-calculator", icon: <Layers className="w-5 h-5" />, color: 45 },
  { title: "Length Converter", path: "/conversion/online-length-converter", icon: <Box className="w-5 h-5" />, color: 265 },
];

const BOARD_SIZES = [
  { label: "2x4", nomT: 2, nomW: 4, actT: 1.5, actW: 3.5 },
  { label: "2x6", nomT: 2, nomW: 6, actT: 1.5, actW: 5.5 },
  { label: "2x8", nomT: 2, nomW: 8, actT: 1.5, actW: 7.25 },
  { label: "2x10", nomT: 2, nomW: 10, actT: 1.5, actW: 9.25 },
  { label: "2x12", nomT: 2, nomW: 12, actT: 1.5, actW: 11.25 },
  { label: "1x4", nomT: 1, nomW: 4, actT: 0.75, actW: 3.5 },
  { label: "1x6", nomT: 1, nomW: 6, actT: 0.75, actW: 5.5 },
  { label: "4x4", nomT: 4, nomW: 4, actT: 3.5, actW: 3.5 },
];

function useLumberCalc() {
  const [size, setSize] = useState("2x6");
  const [lengthFt, setLengthFt] = useState("8");
  const [quantity, setQuantity] = useState("20");
  const [pricePerBf, setPricePerBf] = useState("1.20");
  const preset = BOARD_SIZES.find(b => b.label === size) ?? BOARD_SIZES[1];

  const error = useMemo(() =>
    badPos(lengthFt, "Length") || badInt(quantity, "Quantity") || badOpt(pricePerBf, "Price per board foot"),
  [lengthFt, quantity, pricePerBf]);

  const result = useMemo(() => {
    if (error) return null;
    const len = Number(lengthFt), qty = Number(quantity);
    // Industry convention: board feet use NOMINAL thickness x width, not actual.
    const bfPerBoard = (preset.nomT * preset.nomW * len) / 12;
    const totalBf = bfPerBoard * qty;
    const price = pricePerBf.trim() === "" ? null : Number(pricePerBf);
    if (![bfPerBoard, totalBf].every(Number.isFinite)) return null;
    return { bfPerBoard, totalBf, linearFt: len * qty, qty, len,
      cost: price === null ? null : totalBf * price,
      costPerBoard: price === null ? null : bfPerBoard * price };
  }, [error, preset, lengthFt, quantity, pricePerBf]);

  return { size, setSize, preset, lengthFt, setLengthFt, quantity, setQuantity,
    pricePerBf, setPricePerBf, result, error };
}

export default function LumberCalculator() {
  const calc = useLumberCalc();
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const r = calc.result;

  const copyResult = () => {
    if (!r) return;
    navigator.clipboard.writeText(`Lumber: ${r.qty} x ${calc.preset.label} (${calc.preset.actT} x ${calc.preset.actW} in actual) x ${r.len} ft = ${fmt(r.totalBf)} board feet total (${fmt(r.bfPerBoard)} BF/board), ${fmt(r.linearFt, 0)} linear ft${r.cost !== null ? `, est. cost ${money(r.cost)}` : ""}.`)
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
      <SEO title="Lumber Calculator: Board Feet & Cost | US Online Tools" description="Lumber calculator: pick 2x4, 2x6 or other board sizes, enter length and quantity to get board feet, linear feet and cost at your price per board foot." />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Lumber Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-600 dark:text-green-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Hammer className="w-3.5 h-3.5" /> Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">Lumber Calculator</h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">Estimate board feet, linear feet and cost for dimensional lumber. Pick a standard board size, enter length and quantity, and add a price per board foot if you have one.</p>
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
              <div className="tool-calc-card" style={{ "--calc-hue": 32 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Lumber Calculator</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Board Size (nominal)</label>
                    <select className="tool-calc-input w-full" value={calc.size} onChange={e => calc.setSize(e.target.value)}>
                      {BOARD_SIZES.map(b => (
                        <option key={b.label} value={b.label}>{b.label} — actual {b.actT} x {b.actW} in</option>
                      ))}
                    </select>
                    <p className="text-xs text-muted-foreground mt-1.5">A {calc.preset.label} actually measures {calc.preset.actT} x {calc.preset.actW} inches; board feet still use the nominal {calc.preset.nomT} x {calc.preset.nomW}.</p>
                  </div>
                  <Field label="Board Length (feet)" placeholder="8" value={calc.lengthFt} onChange={e => calc.setLengthFt(e.target.value)} />
                  <Field label="Quantity (boards)" placeholder="20" value={calc.quantity} onChange={e => calc.setQuantity(e.target.value)} />
                  <Field label="Price per Board Foot ($) — optional" placeholder="1.20" hint="Leave blank if your lumber is priced per board instead." value={calc.pricePerBf} onChange={e => calc.setPricePerBf(e.target.value)} />
                </div>
                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <ResultBox label="Board Feet / Board" value={r ? fmt(r.bfPerBoard) : "--"} color="text-green-600 dark:text-green-400" />
                  <ResultBox label="Total Board Feet" value={r ? fmt(r.totalBf) : "--"} color="text-orange-600 dark:text-orange-400" />
                  <ResultBox label="Linear Feet" value={r ? fmt(r.linearFt, 0) : "--"} color="text-blue-600 dark:text-blue-400" />
                  <ResultBox label="Estimated Cost" value={r ? money(r.cost) : "--"} color="text-purple-600 dark:text-purple-400" />
                </div>
                {r && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">{r.qty} boards of {calc.preset.label} x {r.len} ft = {fmt(r.totalBf)} board feet ({fmt(r.bfPerBoard)} BF each) and {fmt(r.linearFt, 0)} linear feet{r.cost !== null ? `, about ${money(r.cost)} at your price (${money(r.costPerBoard)} per board)` : ""}. Board feet use nominal dimensions by industry convention, even though the boards actually measure {calc.preset.actT} x {calc.preset.actW} inches.</p>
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
                    <h4 className="font-bold text-foreground mb-1">Pick the Nominal Size</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">US lumber is sold by nominal size: a 2x6 is named for its rough-sawn size but finishes at 1.5 x 5.5 inches. The preset list shows the actual dimensions for each size so there are no surprises at the yard.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Board Feet Formula</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed"><code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Board feet = nominal thickness (in) x nominal width (in) x length (ft) / 12</code>. One board foot is a piece 12 x 12 x 1 inches. By industry convention the nominal — not actual — dimensions go into the formula.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Cost and Linear Feet</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Total board feet = board feet per board x quantity, and cost = total board feet x price per board foot. Linear feet is simply length x quantity, useful when a supplier prices by the linear foot instead.</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-green-500/5 border border-green-500/15">
                <h2 className="font-black text-foreground mb-2">Worked Example</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">Twenty 2x6 boards, 8 ft long: each is 2 x 6 x 8 / 12 = <strong className="text-foreground">8.00 board feet</strong>, so the stack totals <strong className="text-foreground">160 board feet</strong> and 160 linear feet. At $1.20 per board foot that is <strong className="text-foreground">$192.00</strong> ($9.60 per board).</p>
              </div>
              <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/15">
                <h2 className="font-black text-foreground mb-2">Assumptions</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">Board feet use nominal dimensions (a 2x6 counts as 2 x 6, not 1.5 x 5.5) — the standard lumber-industry convention. Dimensional softwood is often priced per board rather than per board foot; hardwood usually is priced per board foot. Add extra boards for defects and cuts.</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Frequently Asked Questions</h2>
              <div className="space-y-3">
                <FaqItem q="How many board feet are in a 2x6x8?" a="2 x 6 x 8 / 12 = 8 board feet. The same formula gives 5.33 BF for a 2x4x8 and 10.67 BF for a 2x8x8." />
                <FaqItem q="Why is a 2x6 not actually 2 by 6 inches?" a="Nominal sizes come from the rough-sawn board before drying and planing. A finished 2x6 measures 1.5 x 5.5 inches, but board-foot pricing still uses the nominal 2 x 6 by convention." />
                <FaqItem q="What is the difference between board feet and linear feet?" a="Linear feet measure length only, ignoring thickness and width. Board feet measure volume, so a 2x12 has three times the board feet of a 2x4 of the same length." />
                <FaqItem q="How do I price lumber sold per board?" a="Divide the per-board price by the board feet per board to get an equivalent price per board foot, then compare across sizes and suppliers on equal footing." />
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
