import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2, Shield,
  Gamepad2, Lightbulb, Copy, Check, Circle, Flame, Dices,
} from "lucide-react";

// Distance method: a cell is inside the circle when its center is within
// radius + 0.5 blocks of the circle center, where radius = (diameter-1)/2.
// The outline is every inside cell that touches an outside cell, which
// gives the thin, flat-topped ring Minecraft builders expect.

const MIN_DIAMETER = 3;
const MAX_DIAMETER = 99;

interface CirclePattern {
  diameter: number;
  filledGrid: boolean[][];
  outlineCount: number;
  filledCount: number;
}

function buildCircle(diameter: number): CirclePattern {
  const center = (diameter - 1) / 2;
  const radius = (diameter - 1) / 2;
  const filledGrid: boolean[][] = [];
  let filledCount = 0;
  for (let y = 0; y < diameter; y++) {
    const row: boolean[] = [];
    for (let x = 0; x < diameter; x++) {
      const inside = Math.hypot(x - center, y - center) <= radius + 0.5;
      row.push(inside);
      if (inside) filledCount++;
    }
    filledGrid.push(row);
  }
  let outlineCount = 0;
  for (let y = 0; y < diameter; y++) {
    for (let x = 0; x < diameter; x++) {
      if (!filledGrid[y][x]) continue;
      const edge = !filledGrid[y - 1]?.[x] || !filledGrid[y + 1]?.[x] || !filledGrid[y][x - 1] || !filledGrid[y][x + 1];
      if (edge) outlineCount++;
    }
  }
  return { diameter, filledGrid, outlineCount, filledCount };
}

function isOutline(grid: boolean[][], x: number, y: number): boolean {
  if (!grid[y][x]) return false;
  return !grid[y - 1]?.[x] || !grid[y + 1]?.[x] || !grid[y][x - 1] || !grid[y][x + 1];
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
          <motion.div key="answer" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
            <p className="px-5 pb-5 text-muted-foreground leading-relaxed border-t border-border pt-4">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const RELATED_TOOLS = [
  { title: "Minecraft Nether Portal Calculator", path: "/gaming/minecraft-nether-portal-calculator", icon: <Flame className="w-5 h-5" />, color: 16 },
  { title: "Random Number Generator", path: "/math/random-number-generator", icon: <Dices className="w-5 h-5" />, color: 265 },
  { title: "Percentage Calculator", path: "/math/online-percentage-calculator", icon: <Circle className="w-5 h-5" />, color: 200 },
  { title: "Fraction Calculator", path: "/math/fraction-calculator", icon: <Gamepad2 className="w-5 h-5" />, color: 280 },
];

export default function MinecraftCircleCalculator() {
  const [diameterInput, setDiameterInput] = useState("15");
  const [mode, setMode] = useState<"outline" | "filled">("outline");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const { pattern, error } = useMemo<{ pattern: CirclePattern | null; error: string }>(() => {
    const d = Number(diameterInput);
    if (!diameterInput.trim() || !Number.isFinite(d) || !Number.isInteger(d))
      return { pattern: null, error: "Enter a whole-number diameter." };
    if (d < MIN_DIAMETER || d > MAX_DIAMETER)
      return { pattern: null, error: `Diameter must be between ${MIN_DIAMETER} and ${MAX_DIAMETER} blocks.` };
    return { pattern: buildCircle(d), error: "" };
  }, [diameterInput]);

  const patternText = useMemo(() => {
    if (!pattern) return "";
    return pattern.filledGrid
      .map((row, y) => row.map((_, x) => ((mode === "filled" ? pattern.filledGrid[y][x] : isOutline(pattern.filledGrid, x, y)) ? "#" : ".")).join(""))
      .join("\n");
  }, [pattern, mode]);

  const copyPattern = () => {
    if (!pattern) return;
    setCopyError("");
    navigator.clipboard.writeText(patternText)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => setCopyError("Copy failed — your browser blocked clipboard access."));
  };

  const cellSize = pattern ? Math.max(6, Math.min(22, Math.floor(440 / pattern.diameter))) : 16;

  return (
    <Layout>
      <SEO
        title="Minecraft Circle Generator: Blueprint Pattern & Block Count | US Online Tools"
        description="Minecraft circle generator: pick a diameter and get a block-by-block circle pattern with outline and filled block counts. Copy the pattern as text."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/gaming" className="text-muted-foreground hover:text-foreground transition-colors">Gaming Calculators</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Minecraft Circle Generator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-600 dark:text-green-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Gamepad2 className="w-3.5 h-3.5" /> Gaming Calculators
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">
                Minecraft Circle Generator
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Building a tower, dome base, or circular farm? Enter the diameter in blocks and get the exact block-by-block pattern, plus how many blocks you need for the outline or a filled disc.
              </p>
            </section>

            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Odd or even diameters</p>
                <p className="text-muted-foreground text-sm">Odd diameters have a single center block; even diameters center between four blocks. Both work.</p>
              </div>
            </section>

            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 120 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Circle Diameter (blocks)</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Diameter ({MIN_DIAMETER}–{MAX_DIAMETER})</label>
                    <input type="number" min={MIN_DIAMETER} max={MAX_DIAMETER} step="1" placeholder="15" className="tool-calc-input w-full" value={diameterInput} onChange={e => setDiameterInput(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Pattern</label>
                    <div className="flex gap-2">
                      {(["outline", "filled"] as const).map(m => (
                        <button key={m} onClick={() => setMode(m)} className={`flex-1 px-3 py-2.5 rounded-lg text-sm font-bold capitalize transition-colors ${mode === m ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground hover:text-foreground"}`}>
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <input
                  type="range" min={MIN_DIAMETER} max={64} step="1"
                  className="w-full mb-5 accent-primary"
                  value={pattern && pattern.diameter <= 64 ? pattern.diameter : 15}
                  onChange={e => setDiameterInput(e.target.value)}
                  aria-label="Diameter slider"
                />

                {error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{error}</div>
                )}

                {pattern && (
                  <>
                    <div className="flex justify-center mb-5 overflow-x-auto pb-1">
                      <div
                        className="grid gap-[1px] bg-border/40 p-[1px] rounded-lg"
                        style={{ gridTemplateColumns: `repeat(${pattern.diameter}, ${cellSize}px)` }}
                        role="img"
                        aria-label={`${mode} circle pattern, diameter ${pattern.diameter} blocks`}
                      >
                        {pattern.filledGrid.flatMap((row, y) =>
                          row.map((_, x) => {
                            const on = mode === "filled" ? pattern.filledGrid[y][x] : isOutline(pattern.filledGrid, x, y);
                            return (
                              <div
                                key={`${x}-${y}`}
                                style={{ width: cellSize, height: cellSize }}
                                className={on ? "bg-green-600 dark:bg-green-500 rounded-[2px]" : "bg-card rounded-[2px]"}
                              />
                            );
                          })
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="tool-calc-result text-center">
                        <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Outline Blocks</div>
                        <div className="text-lg font-black text-green-600 dark:text-green-400">{pattern.outlineCount.toLocaleString("en-US")}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{Math.ceil(pattern.outlineCount / 64)} stack{Math.ceil(pattern.outlineCount / 64) === 1 ? "" : "s"} of 64</div>
                      </div>
                      <div className="tool-calc-result text-center">
                        <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Filled Blocks</div>
                        <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">{pattern.filledCount.toLocaleString("en-US")}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{Math.ceil(pattern.filledCount / 64)} stack{Math.ceil(pattern.filledCount / 64) === 1 ? "" : "s"} of 64</div>
                      </div>
                      <div className="tool-calc-result text-center">
                        <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Diameter</div>
                        <div className="text-lg font-black text-blue-600 dark:text-blue-400">{pattern.diameter} blocks</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{pattern.diameter % 2 === 1 ? "single center block" : "center between 4 blocks"}</div>
                      </div>
                    </div>

                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                      <div className="flex gap-2 items-start">
                        <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-foreground/80 leading-relaxed">
                          Build tip: place the flat top and bottom runs first, then mirror each quarter. A {pattern.diameter}-block circle needs {pattern.outlineCount} blocks per layer for the ring, or {pattern.filledCount} for a solid disc — multiply by your wall height for towers.
                        </p>
                      </div>
                    </motion.div>
                  </>
                )}

                <button onClick={copyPattern} disabled={!pattern} className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl disabled:opacity-50 hover:-translate-y-0.5 transition-transform">
                  {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Pattern as Text (# / .)</>}
                </button>
                {copyError && <p className="text-sm font-medium text-red-500 mt-2">{copyError}</p>}
                <p className="text-xs text-muted-foreground mt-4">
                  Unofficial fan tool — not affiliated with Mojang or Microsoft. Minecraft is a trademark of Mojang AB.
                </p>
              </div>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">How It Works</h2>
              <div className="space-y-5">
                {[
                  ["Pick a diameter", "The diameter is the full width of the circle in blocks, from one edge to the other. Tower bases commonly run 9–21 blocks; 15 is a good survival starter size."],
                  ["The pattern math", "A block belongs to the circle when its center lies within radius + 0.5 blocks of the center point. The outline is every inside block that touches empty space, giving the thin ring with flat top and bottom runs that reads as a circle in-game."],
                  ["Count your blocks", "Outline count is one layer of wall; filled count is a solid floor or disc. Stacks of 64 are shown so you can plan gathering — a 15-block ring takes 40 blocks per layer."],
                ].map(([h, p], i) => (
                  <div key={h} className="flex gap-4">
                    <div className="w-8 h-8 rounded-lg bg-green-500/10 text-green-600 dark:text-green-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">{i + 1}</div>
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
                  A <strong className="text-foreground">9-block diameter</strong> circle has a 5-block flat run on top and bottom, single diagonal blocks at the corners, and straight 5-block sides. The outline takes <strong className="text-foreground">24 blocks</strong> per layer; filled solid it takes <strong className="text-foreground">69 blocks</strong>. A 10-layer tower wall at that size needs 240 blocks — just under 4 stacks.
                </p>
                <ul className="space-y-2 ml-1">
                  {[
                    "Odd diameters center on one block — easier for doors and symmetry.",
                    "Even diameters suit builds centered on a 2×2 or chunk border.",
                    "Copy the # / . text pattern into notes or a schematic planner.",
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
                <FaqItem q="How many blocks do I need for a Minecraft circle?" a="It depends on diameter and whether you build the outline or a filled disc. A 9-block circle takes 24 outline blocks or 69 filled; a 15-block circle takes 40 outline or 177 filled. This generator shows both counts and stacks of 64." />
                <FaqItem q="Should I use an odd or even diameter?" a="Odd diameters have a single center block, which makes doors, pillars, and symmetry easier. Even diameters center between four blocks, which suits 2-wide entrances. Both produce clean circles here." />
                <FaqItem q="How do I build the circle in-game?" a="Mark the center, lay the flat top and bottom runs, then work down each side following the pattern row by row. The pattern is symmetrical, so build one quarter and mirror it three times." />
                <FaqItem q="What is the largest diameter supported?" a="Up to 99 blocks, which covers almost any survival build. The slider goes to 64; type larger diameters directly into the box." />
                <FaqItem q="Can I copy the pattern?" a="Yes — the copy button puts the pattern on your clipboard as text rows of # for blocks and . for empty space, in whichever mode (outline or filled) is selected." />
              </div>
            </section>

            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Linking Nether Portals?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">Convert Overworld coordinates to Nether coordinates with our portal calculator.</p>
                <Link href="/gaming/minecraft-nether-portal-calculator" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary font-bold rounded-xl hover:-translate-y-0.5 transition-transform">
                  Nether Portal Calculator <ArrowRight className="w-4 h-4" />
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
                <p className="text-sm text-muted-foreground">Patterns are generated in your browser. Not affiliated with Mojang or Microsoft.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
