import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2,
  Lightbulb, Copy, Check, Blocks, Box, BrickWall, Calculator, Construction,
} from "lucide-react";

// ── Helpers ──
const fmt = (n: number | null | undefined, d = 2) =>
  n === null || n === undefined || !Number.isFinite(n)
    ? "--"
    : n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const ceilEps = (n: number) => Math.ceil(n - 1e-9);
const fmtInt = (n: number | null | undefined) =>
  n === null || n === undefined || !Number.isFinite(n) ? "--" : Math.round(n).toLocaleString("en-US");
function reqPos(v: string, label: string) {
  if (v.trim() === "") return `Enter ${label.toLowerCase()}.`;
  if (!Number.isFinite(Number(v)) || Number(v) <= 0) return `${label} must be greater than 0.`;
  return "";
}
function reqCount(v: string, label: string) {
  if (v.trim() === "") return `Enter ${label.toLowerCase()} (0 is allowed).`;
  if (!Number.isFinite(Number(v)) || Number(v) < 0 || !Number.isInteger(Number(v)))
    return `${label} must be a whole number, 0 or more.`;
  return "";
}
function reqPct(v: string, label = "Waste") {
  if (v.trim() === "") return `Enter a ${label.toLowerCase()} percentage, or 0 for none.`;
  if (!Number.isFinite(Number(v)) || Number(v) < 0 || Number(v) > 100)
    return `${label} must be between 0% and 100%.`;
  return "";
}
function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">{label}</label>
      {children}
      {hint && <p className="text-xs text-muted-foreground mt-1.5">{hint}</p>}
    </div>
  );
}
function Num({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <input type="number" min="0" step="any" placeholder={placeholder} className="tool-calc-input w-full" value={value} onChange={e => onChange(e.target.value)} />;
}
function Toggle({ options, value, onChange }: { options: [string, string][]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex rounded-lg overflow-hidden border border-border">
      {options.map(([v, label]) => (
        <button key={v} onClick={() => onChange(v)}
          className={`flex-1 py-2.5 px-2 text-sm font-bold transition-colors ${value === v ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>
          {label}
        </button>
      ))}
    </div>
  );
}
function Tile({ label, value, color }: { label: string; value: string; color: string }) {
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

// ── Calculator Logic ──
// Bricks/sq ft from nominal face module incl. mortar joint:
// modular 8×2.667 in → 6.75; queen 8×3 → 6.00; king 10×3 → 4.80;
// standard 8×2.25 actual + 3/8 joint → 8.375×2.625 → ~6.55.
// Mortar estimate: ~37 modular bricks per 80 lb bag, scaled by face area
// for other sizes (similar mortar per sq ft). Conservative; label estimate.
const BRICKS: Record<string, { label: string; perSqFt: number; perBag: number }> = {
  modular: { label: "Modular (3.625 × 2.25 × 8 in)", perSqFt: 6.75, perBag: 37 },
  queen: { label: "Queen (2.75 × 2.75 × 7.625 in)", perSqFt: 6.0, perBag: 33 },
  king: { label: "King (2.75 × 2.625 × 9.625 in)", perSqFt: 4.8, perBag: 26 },
  standard: { label: "Standard (3.625 × 2.25 × 8 in, 3/8 joint)", perSqFt: 6.55, perBag: 36 },
};
function useBrickCalc() {
  const [lengthFt, setLengthFt] = useState("20");
  const [heightFt, setHeightFt] = useState("8");
  const [brick, setBrick] = useState("modular");
  const [wastePct, setWastePct] = useState("10");

  const error = useMemo(() =>
    reqPos(lengthFt, "Wall length") || reqPos(heightFt, "Wall height") || reqPct(wastePct),
  [lengthFt, heightFt, wastePct]);

  const result = useMemo(() => {
    if (error) return null;
    const area = Number(lengthFt) * Number(heightFt);
    const spec = BRICKS[brick];
    const waste = Number(wastePct);
    if (!Number.isFinite(area) || area <= 0 || !spec) return null;
    const bricksExact = area * spec.perSqFt;
    const bricks = ceilEps(bricksExact * (1 + waste / 100));
    const mortarBags = ceilEps(bricksExact / spec.perBag);
    return { area, perSqFt: spec.perSqFt, bricks, mortarBags, waste, label: spec.label, perBag: spec.perBag };
  }, [error, lengthFt, heightFt, brick, wastePct]);

  return { lengthFt, setLengthFt, heightFt, setHeightFt, brick, setBrick, wastePct, setWastePct, result, error };
}

const RELATED_TOOLS = [
  { title: "Concrete Block Calculator", path: "/construction/concrete-block-calculator", icon: <Blocks className="w-5 h-5" />, color: 30 },
  { title: "Concrete Calculator", path: "/construction/concrete-calculator", icon: <Calculator className="w-5 h-5" />, color: 45 },
  { title: "Rebar Calculator", path: "/construction/rebar-calculator", icon: <Construction className="w-5 h-5" />, color: 200 },
  { title: "Paver Calculator", path: "/construction/paver-calculator", icon: <Box className="w-5 h-5" />, color: 160 },
];
const HOW: [string, string][] = [
  ["Wall Area", "Area = length \u00d7 height in feet. Subtract big openings (garage doors, large windows) from the length or height first, or the count will run high."],
  ["Bricks per Square Foot", "From the nominal face module including the mortar joint: modular 8 \u00d7 2.667 in = 6.75/sq ft, queen 8 \u00d7 3 in = 6.00, king 10 \u00d7 3 in = 4.80, standard (8 \u00d7 2.25 in actual plus a 3/8 in joint) \u2248 6.55. Bricks to order = area \u00d7 rate \u00d7 (1 + waste %), rounded up."],
  ["Mortar Bags (Estimate)", "Figured at roughly 37 modular bricks per 80 lb bag of mortar mix, scaled by brick face area for queen, king and standard (mortar per square foot is similar). It is a conservative planning estimate \u2014 joint size and waste on the wall change it, so check the bag's stated coverage."],
];
const FAQS: [string, string][] = [
  ["How many bricks per square foot?", "Modular brick runs about 6.75 per sq ft including mortar joints, queen about 6.00, king about 4.80 and standard about 6.55. Larger face, fewer bricks."],
  ["How many bricks for a 20x8 wall?", "160 sq ft \u00d7 6.75 = 1,080 modular bricks, or 1,188 with 10% waste for cuts and breakage. Mortar is roughly 30 x 80 lb bags by the estimate used here."],
  ["How much mortar per 100 bricks?", "At roughly 37 modular bricks per 80 lb bag, 100 bricks take about 2.7 bags \u2014 call it 3. Thicker joints and droppings push usage up; the bag label is the final word."],
  ["Does this include a second wythe?", "No \u2014 this is single-wythe face area (veneer or one brick thick). A double-wythe structural wall needs roughly twice the bricks and mortar."],
];

export default function BrickCalculator() {
  const calc = useBrickCalc();
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const summary = calc.result ? `Brick estimate: ${fmtInt(calc.result.area)} sq ft wall, ${calc.result.label} at ${fmt(calc.result.perSqFt)}/sq ft = ${fmtInt(calc.result.bricks)} bricks incl. ${calc.result.waste}% waste; ~${fmtInt(calc.result.mortarBags)} x 80 lb mortar bags (estimate).` : "";
  const copyResult = () => {
    if (!summary) return;
    navigator.clipboard.writeText(summary)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => {});
  };
  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => { setCopiedLink(true); setTimeout(() => setCopiedLink(false), 2000); })
      .catch(() => {});
  };

  return (
    <Layout>
      <SEO title="Brick Calculator: Bricks & Mortar Bags | US Online Tools" description="Brick calculator for walls: enter length, height and brick size to get bricks per square foot, total bricks with waste and mortar bags. Free, no signup." />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Brick Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-600 dark:text-green-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <BrickWall className="w-3.5 h-3.5" /> Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">Brick Calculator</h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">Estimate how many bricks and 80 lb mortar bags a wall needs, by brick size, with a waste allowance for cuts and breakage — free and instant.</p>
            </section>

            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Defaults are prefilled — change any value and results update as you type. No button needed.</p>
              </div>
            </section>

            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 15 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Brick Calculator</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <Field label="Wall Length (feet)"><Num value={calc.lengthFt} onChange={calc.setLengthFt} placeholder="20" /></Field>
                  <Field label="Wall Height (feet)"><Num value={calc.heightFt} onChange={calc.setHeightFt} placeholder="8" /></Field>
                  <Field label="Brick Size" hint="Modular ≈6.75, queen 6.00, king 4.80, standard ≈6.55 bricks per sq ft, mortar joint included.">
                    <select className="tool-calc-input w-full" value={calc.brick} onChange={e => calc.setBrick(e.target.value)}>
                      <option value="modular">Modular — 6.75 / sq ft</option>
                      <option value="queen">Queen — 6.00 / sq ft</option>
                      <option value="king">King — 4.80 / sq ft</option>
                      <option value="standard">Standard — 6.55 / sq ft</option>
                    </select>
                  </Field>
                  <Field label="Waste / Extra (%)" hint="10% covers cuts, breakage and spares. Mortar is figured on the wall itself, before waste bricks.">
                    <Num value={calc.wastePct} onChange={calc.setWastePct} placeholder="10" />
                  </Field>
                </div>
                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

                  <Tile label="Wall Area" value={calc.result ? `${fmtInt(calc.result.area)} sq ft` : "--"} color="text-green-600 dark:text-green-400" />
                  <Tile label="Bricks / sq ft" value={calc.result ? fmt(calc.result.perSqFt) : "--"} color="text-orange-600 dark:text-orange-400" />
                  <Tile label="Bricks to Order" value={calc.result ? fmtInt(calc.result.bricks) : "--"} color="text-blue-600 dark:text-blue-400" />
                  <Tile label="Mortar 80 lb Bags*" value={calc.result ? fmtInt(calc.result.mortarBags) : "--"} color="text-purple-600 dark:text-purple-400" />
                </div>
                {calc.result && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">{`A ${fmtInt(calc.result.area)} sq ft wall in ${calc.result.label} brick at ${fmt(calc.result.perSqFt)} bricks per sq ft needs ${fmtInt(calc.result.bricks)} bricks including ${calc.result.waste}% waste. *Mortar is an estimate at roughly ${calc.result.perBag} bricks per 80 lb bag (about 37 for modular, scaled for size) — ${fmtInt(calc.result.mortarBags)} bags. Joint thickness, droppings and mix type move the real number, so confirm with the mortar manufacturer's coverage. Single-wythe face area only; double-wythe walls need roughly twice the brick.`}</p>
                    </div>
                  </motion.div>
                )}
                <button onClick={copyResult} disabled={!summary}
                  className="mt-4 w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl disabled:opacity-50 hover:-translate-y-0.5 active:translate-y-0 transition-transform">
                  {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Result Summary</>}
                </button>
              </div>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">How It Works</h2>
              <div className="space-y-5">
                {HOW.map(([title, body], i) => (
                  <div key={title} className="flex gap-4">
                    <div className="w-8 h-8 rounded-lg bg-green-500/10 text-green-600 dark:text-green-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">{i + 1}</div>
                    <div>
                      <h4 className="font-bold text-foreground mb-1">{title}</h4>
                      <p className="text-muted-foreground text-sm leading-relaxed">{body}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed mt-5"><strong className="text-foreground">Assumptions:</strong> Single-wythe wall, face area only. Rates include the mortar joint (modular 6.75, queen 6.00, king 4.80, standard ~6.55 per sq ft). Mortar ~37 modular bricks per 80 lb bag scaled by size — an estimate; manufacturer coverage governs.</p>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">Worked Example</h2>
              <p className="text-muted-foreground leading-relaxed text-[15px]">A 20 × 8 ft wall is 160 sq ft. In modular brick at 6.75 per sq ft that is 1,080 bricks; with 10% waste, order 1,188. Mortar at roughly 37 bricks per 80 lb bag is 1,080 ÷ 37 ≈ 30 bags (estimate). The same wall in king brick (4.80/sq ft) needs 768 bricks, or 845 with waste.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
                {["Instant results as you type", "US units first (feet, inches, sq ft)", "Free, private, no signup"].map(text => (
                  <div key={text} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="text-sm font-medium text-foreground">{text}</span>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Frequently Asked Questions</h2>
              <div className="space-y-3">
                {FAQS.map(([q, a]) => <FaqItem key={q} q={q} a={a} />)}
              </div>
            </section>

            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Need More Construction Calculators?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">Explore free tools for concrete, gravel, mulch, drywall, pavers and more — all free, all instant.</p>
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
                <p className="text-sm text-muted-foreground mb-4">Help others estimate bricks and mortar for a wall.</p>
                <button onClick={copyLink}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:-translate-y-0.5 active:translate-y-0 transition-transform">
                  {copiedLink ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Link</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
