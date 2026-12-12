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
  { title: "Flooring Calculator", path: "/construction/flooring-calculator", icon: <Calculator className="w-5 h-5" />, color: 95 },
  { title: "Drywall Calculator", path: "/construction/drywall-calculator", icon: <Ruler className="w-5 h-5" />, color: 220 },
  { title: "Paver Calculator", path: "/construction/paver-calculator", icon: <Layers className="w-5 h-5" />, color: 25 },
  { title: "Concrete Calculator", path: "/construction/concrete-calculator", icon: <Box className="w-5 h-5" />, color: 45 },
];

const TILE_SIZES = [
  { label: "12x12", w: 12, h: 12, groutLbPerSqFt: 0.30 },
  { label: "12x24", w: 12, h: 24, groutLbPerSqFt: 0.20 },
  { label: "18x18", w: 18, h: 18, groutLbPerSqFt: 0.20 },
  { label: "6x24", w: 6, h: 24, groutLbPerSqFt: 0.25 },
  { label: "custom", w: 0, h: 0, groutLbPerSqFt: 0 },
];

function useTileCalc() {
  const [mode, setMode] = useState<"dimensions" | "area">("dimensions");
  const [lengthFt, setLengthFt] = useState("10");
  const [widthFt, setWidthFt] = useState("8");
  const [areaSqFt, setAreaSqFt] = useState("80");
  const [size, setSize] = useState("12x24");
  const [customWIn, setCustomWIn] = useState("12");
  const [customHIn, setCustomHIn] = useState("12");
  const [wastePct, setWastePct] = useState("10");
  const [tilesPerBox, setTilesPerBox] = useState("5");

  const error = useMemo(() =>
    (mode === "dimensions"
      ? badPos(lengthFt, "Length") || badPos(widthFt, "Width")
      : badPos(areaSqFt, "Area")) ||
    (size === "custom" ? badPos(customWIn, "Tile width") || badPos(customHIn, "Tile height") : "") ||
    badWaste(wastePct) || badInt(tilesPerBox, "Tiles per box"),
  [mode, lengthFt, widthFt, areaSqFt, size, customWIn, customHIn, wastePct, tilesPerBox]);

  const result = useMemo(() => {
    if (error) return null;
    const preset = TILE_SIZES.find(t => t.label === size) ?? TILE_SIZES[1];
    const tileW = size === "custom" ? Number(customWIn) : preset.w;
    const tileH = size === "custom" ? Number(customHIn) : preset.h;
    const tileSqFt = (tileW * tileH) / 144;
    const area = mode === "dimensions" ? Number(lengthFt) * Number(widthFt) : Number(areaSqFt);
    const waste = Number(wastePct);
    const areaWithWaste = area * (1 + waste / 100);
    const tiles = Math.ceil(areaWithWaste / tileSqFt);
    const boxes = Math.ceil(tiles / Number(tilesPerBox));
    // Thinset: ~55 sq ft per 50 lb bag assumed (typical 50-60 for large tile).
    const thinsetBags = Math.ceil(areaWithWaste / 55);
    // Grout: rough lb per sq ft by tile size; custom scales with tile area.
    const groutRate = size === "custom"
      ? tileSqFt <= 0.5 ? 0.45 : tileSqFt <= 1 ? 0.30 : tileSqFt <= 2 ? 0.20 : 0.15
      : preset.groutLbPerSqFt;
    const groutLb = areaWithWaste * groutRate;
    if (![area, tiles, boxes, thinsetBags, groutLb].every(Number.isFinite)) return null;
    return { area, areaWithWaste, tileSqFt, tiles, boxes, thinsetBags,
      groutLb, groutBags25: Math.ceil(groutLb / 25), waste, tileW, tileH };
  }, [error, mode, lengthFt, widthFt, areaSqFt, size, customWIn, customHIn, wastePct, tilesPerBox]);

  return { mode, setMode, lengthFt, setLengthFt, widthFt, setWidthFt, areaSqFt, setAreaSqFt,
    size, setSize, customWIn, setCustomWIn, customHIn, setCustomHIn,
    wastePct, setWastePct, tilesPerBox, setTilesPerBox, result, error };
}

export default function TileCalculator() {
  const calc = useTileCalc();
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const r = calc.result;

  const copyResult = () => {
    if (!r) return;
    navigator.clipboard.writeText(`Tile: ${fmt(r.area)} sq ft + ${r.waste}% waste = ${fmt(r.areaWithWaste)} sq ft; ${r.tileW}x${r.tileH} in tiles: ${r.tiles} tiles, ${r.boxes} boxes, ~${r.thinsetBags} x 50 lb thinset bags, ~${fmt(r.groutLb, 1)} lb grout.`)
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
      <SEO title="Tile Calculator: Tiles, Boxes & Grout | US Online Tools" description="Tile calculator: enter floor area and tile size to get tiles needed, boxes, thinset bags and grout pounds, with waste allowance. Free and instant." />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Tile Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-600 dark:text-green-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Hammer className="w-3.5 h-3.5" /> Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">Tile Calculator</h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">Estimate tiles, boxes, thinset mortar and grout for a floor or wall. Enter the area, pick a tile size, and set your waste allowance and tiles per box.</p>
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
              <div className="tool-calc-card" style={{ "--calc-hue": 200 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Tile Calculator</h3>
                </div>
                <div className="mb-5">
                  <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Area to Tile</label>
                  <div className="flex rounded-lg overflow-hidden border border-border">
                    <button onClick={() => calc.setMode("dimensions")} className={`flex-1 py-2.5 text-sm font-bold transition-colors ${calc.mode === "dimensions" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>Length x Width (ft)</button>
                    <button onClick={() => calc.setMode("area")} className={`flex-1 py-2.5 text-sm font-bold transition-colors ${calc.mode === "area" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>Area (sq ft)</button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  {calc.mode === "dimensions" ? (
                    <>
                      <Field label="Length (feet)" placeholder="10" value={calc.lengthFt} onChange={e => calc.setLengthFt(e.target.value)} />
                      <Field label="Width (feet)" placeholder="8" value={calc.widthFt} onChange={e => calc.setWidthFt(e.target.value)} />
                    </>
                  ) : (
                    <Field label="Total Area (square feet)" placeholder="80" value={calc.areaSqFt} onChange={e => calc.setAreaSqFt(e.target.value)} />
                  )}
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Tile Size (inches)</label>
                    <select className="tool-calc-input w-full" value={calc.size} onChange={e => calc.setSize(e.target.value)}>
                      {TILE_SIZES.map(t => (
                        <option key={t.label} value={t.label}>{t.label === "custom" ? "Custom size" : `${t.label} in`}</option>
                      ))}
                    </select>
                  </div>
                  {calc.size === "custom" && (
                    <>
                      <Field label="Tile Width (inches)" placeholder="12" value={calc.customWIn} onChange={e => calc.setCustomWIn(e.target.value)} />
                      <Field label="Tile Height (inches)" placeholder="12" value={calc.customHIn} onChange={e => calc.setCustomHIn(e.target.value)} />
                    </>
                  )}
                  <Field label="Waste / Extra (%)" placeholder="10" hint="10% straight lay; 15% or more for diagonal or herringbone." value={calc.wastePct} onChange={e => calc.setWastePct(e.target.value)} />
                  <Field label="Tiles per Box" placeholder="5" value={calc.tilesPerBox} onChange={e => calc.setTilesPerBox(e.target.value)} />
                </div>
                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <ResultBox label="Area (sq ft)" value={r ? fmt(r.area) : "--"} color="text-green-600 dark:text-green-400" />
                  <ResultBox label="With Waste (sq ft)" value={r ? fmt(r.areaWithWaste) : "--"} color="text-orange-600 dark:text-orange-400" />
                  <ResultBox label="Tiles Needed" value={r ? fmt(r.tiles, 0) : "--"} color="text-blue-600 dark:text-blue-400" />
                  <ResultBox label="Boxes" value={r ? fmt(r.boxes, 0) : "--"} color="text-purple-600 dark:text-purple-400" />
                  <ResultBox label="Thinset 50 lb Bags" value={r ? fmt(r.thinsetBags, 0) : "--"} color="text-green-600 dark:text-green-400" />
                  <ResultBox label="Grout (lb, Est.)" value={r ? fmt(r.groutLb, 1) : "--"} color="text-orange-600 dark:text-orange-400" />
                </div>
                {r && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">{fmt(r.area)} sq ft plus {r.waste}% waste is {fmt(r.areaWithWaste)} sq ft of {r.tileW}x{r.tileH} in tile ({fmt(r.tileSqFt)} sq ft each): {r.tiles} tiles, or {r.boxes} boxes. Thinset and grout ({fmt(r.groutLb, 1)} lb, about {r.groutBags25} x 25 lb bag{r.groutBags25 === 1 ? "" : "s"}) use the stated coverage assumptions — check the bag charts for your trowel and joint width.</p>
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
                    <h4 className="font-bold text-foreground mb-1">Area Plus Waste</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Area = length x width (or enter square feet directly), then add waste for cuts and breakage: 10% for a straight lay, 15%+ for diagonal, herringbone or small rooms with many cuts.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Tiles and Boxes</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed"><code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Tiles = area with waste / tile area (sq ft)</code>, rounded up; boxes = tiles / tiles per box, rounded up. Keep a few spare tiles from the same dye lot for future repairs.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Thinset and Grout</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Thinset assumes about 55 sq ft per 50 lb bag (typical range 50–60 sq ft for large tile with a 1/2 in trowel). Grout is a rough rate by tile size — about 0.20 lb per sq ft for 12x24, 0.30 for 12x12 — since joint width and tile thickness change it a lot.</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-green-500/5 border border-green-500/15">
                <h2 className="font-black text-foreground mb-2">Worked Example</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">A 10 x 8 ft floor is 80 sq ft; with 10% waste, 88 sq ft. A 12x24 in tile covers 2 sq ft, so you need 88 / 2 = <strong className="text-foreground">44 tiles</strong> — at 5 per box, <strong className="text-foreground">9 boxes</strong>. Thinset at 55 sq ft per bag: <strong className="text-foreground">2 bags</strong>. Grout at about 0.20 lb per sq ft: roughly <strong className="text-foreground">17.6 lb</strong>, so one 25 lb bag.</p>
              </div>
              <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/15">
                <h2 className="font-black text-foreground mb-2">Assumptions</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">Thinset coverage of 55 sq ft per 50 lb bag (typical 50–60 for large-format tile; smaller tile and trowels cover more). Grout is a rough estimate by tile size only — joint width, joint depth and tile thickness can shift it substantially, so confirm against the grout manufacturer's coverage chart before buying.</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Frequently Asked Questions</h2>
              <div className="space-y-3">
                <FaqItem q="How many 12x24 tiles do I need for 80 sq ft?" a="Each 12x24 tile covers 2 sq ft. 80 sq ft plus 10% waste is 88 sq ft, so 44 tiles \u2014 9 boxes at 5 tiles per box." />
                <FaqItem q="How much waste should I add for tile?" a="10% for a straight grid layout in a rectangular room, 15% or more for diagonal, herringbone, borders or lots of cuts. Leftover tiles from the same lot are valuable spares." />
                <FaqItem q="How much thinset do I need?" a="A 50 lb bag typically covers 50\u201360 sq ft under large tile with a 1/2 inch notched trowel, and more under small tile. This calculator assumes 55 sq ft per bag." />
                <FaqItem q="How much grout do I need?" a="Roughly 0.2\u20130.3 lb per square foot for common floor tile at a 3/16 in joint, more for small tile and wide joints. Check the bag's coverage chart for your tile and joint width." />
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
