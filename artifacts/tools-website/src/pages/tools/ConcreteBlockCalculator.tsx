import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2,
  Lightbulb, Copy, Check, Blocks, BrickWall, Calculator, Construction, Ruler,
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
// Standard 8×8×16 CMU: actual 7.625×7.625×15.625 in; with 3/8 in joints the
// face module is 16×8 in = 0.889 sq ft → 1.125 blocks/sq ft.
// Mortar estimate: ~13 blocks per 80 lb bag (common 12–14 range midpoint).
function useBlockCalc() {
  const [lengthFt, setLengthFt] = useState("20");
  const [heightFt, setHeightFt] = useState("8");
  const [wastePct, setWastePct] = useState("10");

  const error = useMemo(() =>
    reqPos(lengthFt, "Wall length") || reqPos(heightFt, "Wall height") || reqPct(wastePct),
  [lengthFt, heightFt, wastePct]);

  const result = useMemo(() => {
    if (error) return null;
    const area = Number(lengthFt) * Number(heightFt);
    const waste = Number(wastePct);
    if (!Number.isFinite(area) || area <= 0) return null;
    const blocksExact = area * 1.125;
    const blocks = ceilEps(blocksExact * (1 + waste / 100));
    const mortarBags = ceilEps(blocksExact / 13);
    const courses = ceilEps((Number(heightFt) * 12) / 8);
    const perCourse = ceilEps((Number(lengthFt) * 12) / 16);
    return { area, blocks, mortarBags, courses, perCourse, waste };
  }, [error, lengthFt, heightFt, wastePct]);

  return { lengthFt, setLengthFt, heightFt, setHeightFt, wastePct, setWastePct, result, error };
}

const RELATED_TOOLS = [
  { title: "Brick Calculator", path: "/construction/brick-calculator", icon: <BrickWall className="w-5 h-5" />, color: 15 },
  { title: "Concrete Calculator", path: "/construction/concrete-calculator", icon: <Calculator className="w-5 h-5" />, color: 45 },
  { title: "Rebar Calculator", path: "/construction/rebar-calculator", icon: <Construction className="w-5 h-5" />, color: 200 },
  { title: "Fence Post Concrete Calculator", path: "/construction/fence-post-concrete-calculator", icon: <Ruler className="w-5 h-5" />, color: 152 },
];
const HOW: [string, string][] = [
  ["Wall Area", "Area = length \u00d7 height in feet. Subtract large openings first; small windows and doors are often left in as cutting waste."],
  ["Blocks per Square Foot", "A standard 8 \u00d7 8 \u00d7 16 in block (actual 15.625 \u00d7 7.625 in face) plus 3/8 in mortar joints modules to 16 \u00d7 8 in, which is 0.889 sq ft \u2014 so 1.125 blocks per sq ft. Blocks to order = area \u00d7 1.125 \u00d7 (1 + waste %), rounded up."],
  ["Mortar & Courses", "Mortar is estimated at roughly 13 blocks per 80 lb bag (the middle of the common 12\u201314 range). Courses = height in inches \u00f7 8, blocks per course = length in inches \u00f7 16, each rounded up. Core grout and reinforcement are excluded."],
];
const FAQS: [string, string][] = [
  ["How many concrete blocks per square foot?", "1.125 for standard 8\u00d78\u00d716 blocks: each block plus its mortar joint covers 16 \u00d7 8 inches, or 0.889 sq ft of wall."],
  ["How many blocks for a 20x8 wall?", "180 blocks in the wall (12 courses of 15), or 198 with 10% waste. Mortar runs about 14 x 80 lb bags at roughly 13 blocks per bag."],
  ["What is the actual size of an 8x8x16 block?", "7.625 \u00d7 7.625 \u00d7 15.625 inches. The nominal 8\u00d78\u00d716 size includes the 3/8 inch mortar joint, which is why walls module out in 8 inch increments."],
  ["Does this include grout for the cores?", "No \u2014 blocks and mortar only. Filled cores, bond beams and vertical rebar need grout figured from your plans and local code."],
];

export default function ConcreteBlockCalculator() {
  const calc = useBlockCalc();
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const summary = calc.result ? `Concrete block estimate: ${fmtInt(calc.result.area)} sq ft wall at 1.125 blocks/sq ft = ${fmtInt(calc.result.blocks)} blocks incl. ${calc.result.waste}% waste; ~${fmtInt(calc.result.mortarBags)} x 80 lb mortar bags (estimate).` : "";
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
      <SEO title="Concrete Block Calculator: CMU Blocks & Mortar | US Online Tools" description="Concrete block calculator: enter wall length and height to get 8x8x16 CMU block count with waste, mortar bags and courses. Free estimate, no signup." />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Concrete Block Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-600 dark:text-green-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Blocks className="w-3.5 h-3.5" /> Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">Concrete Block Calculator</h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">Estimate standard 8 × 8 × 16 inch concrete blocks (CMU) and mortar bags for a wall, with waste for cuts and breakage — free and instant.</p>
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
              <div className="tool-calc-card" style={{ "--calc-hue": 30 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Concrete Block Calculator</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <Field label="Wall Length (feet)"><Num value={calc.lengthFt} onChange={calc.setLengthFt} placeholder="20" /></Field>
                  <Field label="Wall Height (feet)"><Num value={calc.heightFt} onChange={calc.setHeightFt} placeholder="8" /></Field>
                  <Field label="Block Size" hint="Standard CMU is 8 × 8 × 16 in nominal; actual size is 7.625 × 7.625 × 15.625 in, the difference being the 3/8 in mortar joint.">
                    <select className="tool-calc-input w-full" value="8x8x16" onChange={() => {}}>
                      <option value="8x8x16">8 × 8 × 16 in CMU — 1.125 / sq ft</option>
                    </select>
                  </Field>
                  <Field label="Waste / Extra (%)" hint="10% covers cuts, breakage and spares. Mortar is figured on blocks in the wall, before waste.">
                    <Num value={calc.wastePct} onChange={calc.setWastePct} placeholder="10" />
                  </Field>
                </div>
                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

                  <Tile label="Wall Area" value={calc.result ? `${fmtInt(calc.result.area)} sq ft` : "--"} color="text-green-600 dark:text-green-400" />
                  <Tile label="Blocks to Order" value={calc.result ? fmtInt(calc.result.blocks) : "--"} color="text-orange-600 dark:text-orange-400" />
                  <Tile label="Mortar 80 lb Bags*" value={calc.result ? fmtInt(calc.result.mortarBags) : "--"} color="text-blue-600 dark:text-blue-400" />
                  <Tile label="Courses" value={calc.result ? `${fmtInt(calc.result.courses)} × ${fmtInt(calc.result.perCourse)}/course` : "--"} color="text-purple-600 dark:text-purple-400" />
                </div>
                {calc.result && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">{`A ${fmtInt(calc.result.area)} sq ft wall at 1.125 blocks per sq ft needs ${fmtInt(calc.result.blocks)} standard 8×8×16 blocks including ${calc.result.waste}% waste — about ${fmtInt(calc.result.courses)} courses of ${fmtInt(calc.result.perCourse)} blocks. *Mortar is an estimate at roughly 13 blocks per 80 lb bag: ${fmtInt(calc.result.mortarBags)} bags. Grout for filled cores, bond beams and rebar are not included — engineered walls need those figured from the plans.`}</p>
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
              <p className="text-muted-foreground text-sm leading-relaxed mt-5"><strong className="text-foreground">Assumptions:</strong> Standard 8×8×16 CMU (actual 15.625×7.625 in face) with 3/8 in joints = 1.125 blocks/sq ft. Mortar ~13 blocks per 80 lb bag, an estimate. Grout, bond beams, lintels and rebar excluded.</p>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">Worked Example</h2>
              <p className="text-muted-foreground leading-relaxed text-[15px]">A 20 × 8 ft wall is 160 sq ft. At 1.125 blocks per sq ft that is 180 blocks — 12 courses of 15 — and 198 to order with 10% waste. Mortar at roughly 13 blocks per 80 lb bag is 180 ÷ 13 ≈ 14 bags.</p>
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
                <p className="text-sm text-muted-foreground mb-4">Help others estimate concrete blocks and mortar for a wall.</p>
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
