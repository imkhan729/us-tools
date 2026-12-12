import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2,
  Lightbulb, Copy, Check, Calculator, Layers, Leaf, PaintRoller,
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
// Standard deductions: door 21 sq ft (3×7 ft), window 15 sq ft (3×5 ft).
// Coverage presets: 350 or 400 sq ft/gal per coat; primer ~300 sq ft/gal, 1 coat.
function usePaintCalc() {
  const [mode, setMode] = useState("room");
  const [lengthFt, setLengthFt] = useState("12");
  const [widthFt, setWidthFt] = useState("10");
  const [heightFt, setHeightFt] = useState("8");
  const [wallArea, setWallArea] = useState("352");
  const [doors, setDoors] = useState("1");
  const [windows, setWindows] = useState("2");
  const [coats, setCoats] = useState("2");
  const [coverage, setCoverage] = useState("350");
  const [primer, setPrimer] = useState("yes");

  const gross = mode === "room"
    ? 2 * (Number(lengthFt) + Number(widthFt)) * Number(heightFt)
    : Number(wallArea);
  const deduction = Number(doors) * 21 + Number(windows) * 15;

  const error = useMemo(() => {
    const e = mode === "room"
      ? reqPos(lengthFt, "Length") || reqPos(widthFt, "Width") || reqPos(heightFt, "Ceiling height")
      : reqPos(wallArea, "Wall area");
    if (e) return e;
    const e2 = reqCount(doors, "Doors") || reqCount(windows, "Windows") || reqCount(coats, "Coats");
    if (e2) return e2;
    if (Number(coats) < 1 || Number(coats) > 5) return "Coats must be between 1 and 5.";
    if (Number.isFinite(gross) && Number.isFinite(deduction) && deduction >= gross)
      return "Doors and windows deduct more than the total wall area — check the counts.";
    return "";
  }, [mode, lengthFt, widthFt, heightFt, wallArea, doors, windows, coats, gross, deduction]);

  const result = useMemo(() => {
    if (error || !Number.isFinite(gross) || gross <= 0) return null;
    const paintable = gross - deduction;
    const gallons = (paintable * Number(coats)) / Number(coverage);
    const primerGallons = primer === "yes" ? paintable / 300 : 0;
    if (!Number.isFinite(gallons) || gallons <= 0 || paintable <= 0) return null;
    const quarts = ceilEps(gallons * 4);
    const buyGallons = Math.floor(quarts / 4);
    const buyQuarts = quarts % 4;
    const buyText = buyQuarts === 0 ? `${buyGallons} gal`
      : buyGallons === 0 ? `${buyQuarts} qt` : `${buyGallons} gal + ${buyQuarts} qt`;
    return { gross, deduction, paintable, gallons, primerGallons, buyText, coats: Number(coats), coverage: Number(coverage) };
  }, [error, gross, deduction, coats, coverage, primer]);

  return { mode, setMode, lengthFt, setLengthFt, widthFt, setWidthFt, heightFt, setHeightFt,
    wallArea, setWallArea, doors, setDoors, windows, setWindows, coats, setCoats,
    coverage, setCoverage, primer, setPrimer, result, error };
}

const RELATED_TOOLS = [
  { title: "Drywall Calculator", path: "/construction/drywall-calculator", icon: <Layers className="w-5 h-5" />, color: 210 },
  { title: "Insulation Calculator", path: "/construction/insulation-calculator", icon: <Layers className="w-5 h-5" />, color: 190 },
  { title: "Concrete Calculator", path: "/construction/concrete-calculator", icon: <Calculator className="w-5 h-5" />, color: 45 },
  { title: "Mulch Calculator", path: "/construction/mulch-calculator", icon: <Leaf className="w-5 h-5" />, color: 130 },
];
const HOW: [string, string][] = [
  ["Measure the Walls", "Room mode uses wall area = 2 \u00d7 (length + width) \u00d7 ceiling height. Wall-area mode takes your own total if you measured each wall separately \u2014 handy for one accent wall or an L-shaped room."],
  ["Deduct Doors & Windows", "Each standard door deducts 21 sq ft (3 \u00d7 7 ft) and each window 15 sq ft (3 \u00d7 5 ft). Oversized sliders or picture windows deduct more \u2014 switch to wall-area mode and subtract them yourself for those."],
  ["Gallons & What to Buy", "Gallons = paintable area \u00d7 coats \u00f7 coverage (350 or 400 sq ft/gal). The buy figure rounds up to the nearest quart. Primer, when included, is 1 coat at about 300 sq ft/gal. Ceilings and trim are not included."],
];
const FAQS: [string, string][] = [
  ["How many gallons of paint for a 12x10 room?", "About 1.72 gallons for two coats on the walls (301 sq ft paintable after one door and two windows), so buy 2 gallons. One coat would need about 0.86 gallons."],
  ["How much area does a gallon of paint cover?", "Typically 350\u2013400 sq ft per coat on smooth, primed walls. Rough texture, bare drywall and drastic color changes cover less \u2014 the can label states the rated coverage."],
  ["Do I need primer?", "Primer helps on bare drywall, patched areas, stains and big color changes. Figure one coat at about 300 sq ft per gallon; paint-and-primer-in-one often still benefits from a separate primer on new drywall."],
  ["Should I deduct doors and windows?", "Yes for accuracy on small rooms \u2014 a door is about 21 sq ft and a window about 15 sq ft. Skipping deductions just leaves a little extra paint, which is fine for touch-ups."],
];

export default function PaintCalculator() {
  const calc = usePaintCalc();
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const summary = calc.result ? `Paint estimate: ${fmtInt(calc.result.paintable)} sq ft paintable, ${calc.result.coats} coats at ${calc.result.coverage} sq ft/gal = ${fmt(calc.result.gallons)} gal exact — buy ${calc.result.buyText}.${calc.result.primerGallons > 0 ? ` Primer ~${fmt(calc.result.primerGallons)} gal.` : ""}` : "";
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
      <SEO title="Paint Calculator: Gallons for Walls & Rooms | US Online Tools" description="Paint calculator for rooms and walls: deduct doors and windows, set coats and coverage, and get exact gallons, quarts to buy and primer. Free, no signup." />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Paint Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-600 dark:text-green-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <PaintRoller className="w-3.5 h-3.5" /> Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">Paint Calculator</h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">Work out how many gallons of paint (and primer) your room or walls need. Doors and windows are deducted automatically — free, instant, and no signup needed.</p>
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
              <div className="tool-calc-card" style={{ "--calc-hue": 265 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Paint Calculator</h3>
                </div>

                <div className="mb-5">
                  <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Measure By</label>
                  <Toggle value={calc.mode} onChange={calc.setMode}
                    options={[["room", "Room L × W × Height"], ["area", "Wall Area (sq ft)"]]} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  {calc.mode === "room" ? (
                    <>
                      <Field label="Room Length (feet)"><Num value={calc.lengthFt} onChange={calc.setLengthFt} placeholder="12" /></Field>
                      <Field label="Room Width (feet)"><Num value={calc.widthFt} onChange={calc.setWidthFt} placeholder="10" /></Field>
                      <Field label="Ceiling Height (feet)"><Num value={calc.heightFt} onChange={calc.setHeightFt} placeholder="8" /></Field>
                    </>
                  ) : (
                    <Field label="Total Wall Area (sq ft)" hint="Add up every wall: length × height each.">
                      <Num value={calc.wallArea} onChange={calc.setWallArea} placeholder="352" />
                    </Field>
                  )}
                  <Field label="Doors" hint="Each door deducts 21 sq ft (standard 3 × 7 ft).">
                    <Num value={calc.doors} onChange={calc.setDoors} placeholder="1" />
                  </Field>
                  <Field label="Windows" hint="Each window deducts 15 sq ft (standard 3 × 5 ft).">
                    <Num value={calc.windows} onChange={calc.setWindows} placeholder="2" />
                  </Field>
                  <Field label="Coats of Paint"><Num value={calc.coats} onChange={calc.setCoats} placeholder="2" /></Field>
                  <Field label="Paint Coverage" hint="Check your can — most interior paint covers 350–400 sq ft per gallon per coat.">
                    <select className="tool-calc-input w-full" value={calc.coverage} onChange={e => calc.setCoverage(e.target.value)}>
                      <option value="350">350 sq ft / gallon (typical)</option>
                      <option value="400">400 sq ft / gallon (smooth walls)</option>
                    </select>
                  </Field>
                  <Field label="Include Primer?" hint="Primer figured at about 300 sq ft per gallon, 1 coat.">
                    <Toggle value={calc.primer} onChange={calc.setPrimer} options={[["yes", "Yes"], ["no", "No"]]} />
                  </Field>
                </div>
                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

                  <Tile label="Paintable Area" value={calc.result ? `${fmtInt(calc.result.paintable)} sq ft` : "--"} color="text-green-600 dark:text-green-400" />
                  <Tile label="Paint (exact)" value={calc.result ? `${fmt(calc.result.gallons)} gal` : "--"} color="text-orange-600 dark:text-orange-400" />
                  <Tile label="Buy (rounded up)" value={calc.result ? calc.result.buyText : "--"} color="text-blue-600 dark:text-blue-400" />
                  <Tile label="Primer" value={calc.result ? (calc.result.primerGallons > 0 ? `${fmt(calc.result.primerGallons)} gal` : "—") : "--"} color="text-purple-600 dark:text-purple-400" />
                </div>
                {calc.result && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">{`Your ${fmtInt(calc.result.paintable)} sq ft of paintable wall needs ${fmt(calc.result.gallons)} gallons for ${calc.result.coats} coat${calc.result.coats === 1 ? "" : "s"} at ${calc.result.coverage} sq ft/gal — buy ${calc.result.buyText} (rounded up to the nearest quart) so you don't run short mid-wall.${calc.result.primerGallons > 0 ? ` Primer: about ${fmt(calc.result.primerGallons)} gallons for one coat at ~300 sq ft/gal.` : ""} Rough, textured or unprimed drywall drinks more paint, so keep the receipt and buy from one batch for color match.`}</p>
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
              <p className="text-muted-foreground text-sm leading-relaxed mt-5"><strong className="text-foreground">Assumptions:</strong> Standard 21 sq ft doors and 15 sq ft windows; coverage 350/400 sq ft per gallon per coat and primer ~300 sq ft/gal — always check the coverage printed on your can. Ceilings, trim and cabinets are excluded.</p>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">Worked Example</h2>
              <p className="text-muted-foreground leading-relaxed text-[15px]">A 12 × 10 ft room with 8 ft ceilings has 2 × (12 + 10) × 8 = 352 sq ft of wall. Deduct 1 door (21) and 2 windows (30) for 301 sq ft paintable. Two coats at 350 sq ft/gal need 301 × 2 ÷ 350 = 1.72 gallons, so buy 1 gallon + 3 quarts (or simply 2 gallons and keep the extra for touch-ups). Primer at ~300 sq ft/gal is about 1.00 gallon.</p>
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
                <p className="text-sm text-muted-foreground mb-4">Help others work out how many gallons of paint they need.</p>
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
