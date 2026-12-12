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
  { title: "Stair Calculator", path: "/construction/stair-calculator", icon: <Ruler className="w-5 h-5" />, color: 265 },
  { title: "Concrete Calculator", path: "/construction/concrete-calculator", icon: <Layers className="w-5 h-5" />, color: 45 },
  { title: "Fence Post Concrete Calculator", path: "/construction/fence-post-concrete-calculator", icon: <Box className="w-5 h-5" />, color: 25 },
];

function useDeckCalc() {
  const [lengthFt, setLengthFt] = useState("16");
  const [widthFt, setWidthFt] = useState("12");
  const [boardWidthIn, setBoardWidthIn] = useState("5.5");
  const [gapIn, setGapIn] = useState("0.125");
  const [joistSpacingIn, setJoistSpacingIn] = useState("16");
  const [wastePct, setWastePct] = useState("10");

  const error = useMemo(() =>
    badPos(lengthFt, "Deck length") || badPos(widthFt, "Deck width") ||
    badPos(boardWidthIn, "Board width") ||
    (gapIn.trim() === "" || !Number.isFinite(Number(gapIn)) || Number(gapIn) < 0
      ? "Gap must be 0 or more (use 0.125 for a 1/8 in gap)." : "") ||
    badPos(joistSpacingIn, "Joist spacing") || badWaste(wastePct),
  [lengthFt, widthFt, boardWidthIn, gapIn, joistSpacingIn, wastePct]);

  const result = useMemo(() => {
    if (error) return null;
    const len = Number(lengthFt), wid = Number(widthFt), waste = Number(wastePct);
    // Boards run along the length; rows stack across the width.
    const rows = Math.ceil((wid * 12) / (Number(boardWidthIn) + Number(gapIn)));
    const boardsToBuy = Math.ceil(rows * (1 + waste / 100));
    // Joists run across the width, spaced along the length, one at each end.
    const joists = Math.floor((len * 12) / Number(joistSpacingIn)) + 1;
    // Posts on a grid no wider than 8 ft in either direction (estimate).
    const posts = (Math.floor(wid / 8) + 1) * (Math.floor(len / 8) + 1);
    const screws = Math.ceil(2 * rows * joists * (1 + waste / 100)); // 2 per crossing
    if (![rows, boardsToBuy, joists, posts, screws].every(Number.isFinite)) return null;
    return { rows, boardsToBuy, boardLinearFt: rows * len, joists,
      joistLinearFt: joists * wid, posts, concreteBags: posts, screws, len, wid, waste };
  }, [error, lengthFt, widthFt, boardWidthIn, gapIn, joistSpacingIn, wastePct]);

  return { lengthFt, setLengthFt, widthFt, setWidthFt, boardWidthIn, setBoardWidthIn,
    gapIn, setGapIn, joistSpacingIn, setJoistSpacingIn, wastePct, setWastePct, result, error };
}

export default function DeckCalculator() {
  const calc = useDeckCalc();
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const r = calc.result;

  const copyResult = () => {
    if (!r) return;
    navigator.clipboard.writeText(`Deck ${r.len} x ${r.wid} ft: ${r.rows} board rows (buy ${r.boardsToBuy} with ${r.waste}% waste, ${fmt(r.boardLinearFt, 0)} linear ft), ${r.joists} joists (${fmt(r.joistLinearFt, 0)} linear ft), ~${r.posts} posts, ~${r.concreteBags} x 80 lb concrete bags, ~${fmt(r.screws, 0)} screws. Estimate only.`)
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
      <SEO title="Deck Calculator: Boards, Joists & Posts | US Online Tools" description="Deck calculator: enter deck size to estimate deck boards, joists, posts, concrete bags and screws, with waste allowance and stated assumptions. Free." />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Deck Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-600 dark:text-green-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Hammer className="w-3.5 h-3.5" /> Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">Deck Calculator</h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">Estimate decking boards, joists, posts, concrete bags and screws from your deck size. Every assumption is stated below — this is a materials estimate, not a structural design.</p>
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
              <div className="tool-calc-card" style={{ "--calc-hue": 152 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Deck Calculator</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <Field label="Deck Length (feet)" placeholder="16" hint="Direction the deck boards run." value={calc.lengthFt} onChange={e => calc.setLengthFt(e.target.value)} />
                  <Field label="Deck Width (feet)" placeholder="12" value={calc.widthFt} onChange={e => calc.setWidthFt(e.target.value)} />
                  <Field label="Deck Board Width (inches)" placeholder="5.5" hint="5.5 in is a standard 5/4x6 deck board." value={calc.boardWidthIn} onChange={e => calc.setBoardWidthIn(e.target.value)} />
                  <Field label="Gap Between Boards (inches)" placeholder="0.125" hint="1/8 in = 0.125, typical for drainage and expansion." value={calc.gapIn} onChange={e => calc.setGapIn(e.target.value)} />
                  <Field label="Joist Spacing (inches on center)" placeholder="16" hint="16 in on center is standard; composite often needs 12 in for diagonal layouts." value={calc.joistSpacingIn} onChange={e => calc.setJoistSpacingIn(e.target.value)} />
                  <Field label="Waste / Extra (%)" placeholder="10" value={calc.wastePct} onChange={e => calc.setWastePct(e.target.value)} />
                </div>
                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <ResultBox label="Deck Boards (Rows)" value={r ? fmt(r.rows, 0) : "--"} color="text-green-600 dark:text-green-400" />
                  <ResultBox label="Boards to Buy" value={r ? fmt(r.boardsToBuy, 0) : "--"} color="text-orange-600 dark:text-orange-400" />
                  <ResultBox label="Board Linear Ft" value={r ? fmt(r.boardLinearFt, 0) : "--"} color="text-blue-600 dark:text-blue-400" />
                  <ResultBox label="Joists" value={r ? fmt(r.joists, 0) : "--"} color="text-purple-600 dark:text-purple-400" />
                  <ResultBox label="Joist Linear Ft" value={r ? fmt(r.joistLinearFt, 0) : "--"} color="text-green-600 dark:text-green-400" />
                  <ResultBox label="Posts (Est.)" value={r ? fmt(r.posts, 0) : "--"} color="text-orange-600 dark:text-orange-400" />
                  <ResultBox label="80 lb Concrete Bags" value={r ? fmt(r.concreteBags, 0) : "--"} color="text-blue-600 dark:text-blue-400" />
                  <ResultBox label="Screws (Est.)" value={r ? fmt(r.screws, 0) : "--"} color="text-purple-600 dark:text-purple-400" />
                </div>
                {r && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">A {r.len} x {r.wid} ft deck needs {r.rows} rows of decking — buy {r.boardsToBuy} boards with {r.waste}% waste — over {r.joists} joists. Posts ({r.posts}), concrete bags and screws ({fmt(r.screws, 0)}) are estimates from the assumptions below, not a structural design; check span tables and local code before building.</p>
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
                    <h4 className="font-bold text-foreground mb-1">Deck Boards</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed"><code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Rows = deck width (in) / (board width + gap)</code>, rounded up. Boards to buy adds your waste percentage. This assumes one board spans the full deck length with no butt joints.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Joists</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed"><code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Joists = deck length (in) / spacing + 1</code>, so there is a joist at each end. Joist linear feet = joists x deck width. Joist size (2x8, 2x10...) depends on span — check span tables.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Posts, Concrete and Screws</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Posts are estimated on a grid no wider than 8 ft in either direction, with one 80 lb bag of concrete per post footing and 2 screws at every board-to-joist crossing, plus waste. All three are planning estimates only.</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-green-500/5 border border-green-500/15">
                <h2 className="font-black text-foreground mb-2">Worked Example</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">A 16 x 12 ft deck with 5.5 in boards and a 1/8 in gap: 144 / 5.625 = 25.6, so <strong className="text-foreground">26 board rows</strong> (buy 29 with 10% waste, 416 linear ft installed). Joists at 16 in on center: 192 / 16 + 1 = <strong className="text-foreground">13 joists</strong>. Posts on an 8 ft grid: 2 x 3 = <strong className="text-foreground">6 posts</strong>, 6 concrete bags, and about <strong className="text-foreground">744 screws</strong> including waste.</p>
              </div>
              <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/15">
                <h2 className="font-black text-foreground mb-2">Assumptions</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">Boards run along the length in single full-length pieces; joists run across the width at your spacing with one at each end. Posts use an 8 ft maximum grid, one 80 lb concrete bag per post, and 2 screws per board-joist crossing. Footing depth, beam size, joist size and post count for a real deck depend on height, soil, frost line and local code — this calculator does not design the structure.</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Frequently Asked Questions</h2>
              <div className="space-y-3">
                <FaqItem q="How many deck boards do I need for a 12x16 deck?" a="With 5.5 in boards and a 1/8 in gap across the 12 ft width: 26 rows of 16 ft boards. Buy about 29 to cover waste, defects and cuts." />
                <FaqItem q="What joist spacing should I use?" a="16 inches on center is the common standard for wood and most composite decking run straight. Diagonal composite layouts often require 12 inches \u2014 follow the board manufacturer's spec." />
                <FaqItem q="How many posts does a deck need?" a="It depends on beam spans, deck height and code. This tool estimates a grid no wider than 8 ft each way for material planning; a permit drawing or span table gives the real count." />
                <FaqItem q="How many screws per deck board?" a="Two screws at every joist crossing is standard for face-screwed boards. A 16 ft board over 13 joists takes 26 screws before waste." />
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
