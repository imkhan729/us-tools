import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2, Shield,
  Gamepad2, Lightbulb, Copy, Check, Circle, Flame, Dices, ArrowRightLeft,
} from "lucide-react";

// Nether travel is 8:1 — one block in the Nether equals eight blocks in
// the Overworld. Overworld -> Nether divides X and Z by 8; the reverse
// multiplies by 8. Y (height) is not scaled. Block coordinates are
// whole numbers, so results are floored toward negative infinity,
// matching how the game maps a position to a block.

type Direction = "toNether" | "toOverworld";

const fmtCoord = (n: number) => n.toLocaleString("en-US");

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
  { title: "Minecraft Circle Generator", path: "/gaming/minecraft-circle-calculator", icon: <Circle className="w-5 h-5" />, color: 120 },
  { title: "Random Number Generator", path: "/math/random-number-generator", icon: <Dices className="w-5 h-5" />, color: 265 },
];

export default function MinecraftNetherPortalCalculator() {
  const [direction, setDirection] = useState<Direction>("toNether");
  const [x, setX] = useState("800");
  const [z, setZ] = useState("-400");
  const [y, setY] = useState("64");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const { result, error } = useMemo(() => {
    if (!x.trim() || !z.trim()) return { result: null, error: "Enter the X and Z coordinates." };
    const xv = Number(x), zv = Number(z);
    const yv = y.trim() === "" ? null : Number(y);
    if (!Number.isFinite(xv) || !Number.isFinite(zv)) return { result: null, error: "X and Z must be numbers." };
    if (yv !== null && !Number.isFinite(yv)) return { result: null, error: "Y must be a number, or left blank." };
    if (Math.abs(xv) > 30_000_000 || Math.abs(zv) > 30_000_000)
      return { result: null, error: "Coordinates beyond ±30,000,000 are outside the world border." };

    const exactX = direction === "toNether" ? xv / 8 : xv * 8;
    const exactZ = direction === "toNether" ? zv / 8 : zv * 8;
    return {
      result: {
        exactX, exactZ,
        blockX: Math.floor(exactX),
        blockZ: Math.floor(exactZ),
        y: yv,
      },
      error: "",
    };
  }, [direction, x, z, y]);

  const fromLabel = direction === "toNether" ? "Overworld" : "Nether";
  const toLabel = direction === "toNether" ? "Nether" : "Overworld";

  const copyResult = () => {
    if (!result) return;
    setCopyError("");
    const text = `${toLabel} portal coordinates: X ${result.blockX}, Z ${result.blockZ}${result.y !== null ? `, Y ${result.y} (unchanged)` : ""} (from ${fromLabel} X ${x}, Z ${z}).`;
    navigator.clipboard.writeText(text)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => setCopyError("Copy failed — your browser blocked clipboard access."));
  };

  return (
    <Layout>
      <SEO
        title="Minecraft Nether Portal Calculator: Overworld to Nether | US Online Tools"
        description="Minecraft Nether portal calculator: convert Overworld X and Z coordinates to Nether coordinates and back using the 8-to-1 ratio. Free, no signup needed."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/gaming" className="text-muted-foreground hover:text-foreground transition-colors">Gaming Calculators</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Minecraft Nether Portal Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-red-500/10 text-red-600 dark:text-red-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Gamepad2 className="w-3.5 h-3.5" /> Gaming Calculators
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">
                Minecraft Nether Portal Calculator
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                One Nether block equals eight Overworld blocks. Enter your portal coordinates to get the exact spot to build the matching portal on the other side — in either direction — so your portals link instead of spawning new ones.
              </p>
            </section>

            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">The 8:1 rule</p>
                <p className="text-muted-foreground text-sm">Overworld → Nether: divide X and Z by 8. Nether → Overworld: multiply by 8. Y never changes.</p>
              </div>
            </section>

            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 16 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">{fromLabel} → {toLabel} Coordinates</h3>
                </div>

                <div className="flex gap-2 mb-5">
                  <button onClick={() => setDirection("toNether")} className={`flex-1 px-3 py-2.5 rounded-lg text-sm font-bold transition-colors ${direction === "toNether" ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground hover:text-foreground"}`}>
                    Overworld → Nether (÷ 8)
                  </button>
                  <button onClick={() => setDirection("toOverworld")} className={`flex-1 px-3 py-2.5 rounded-lg text-sm font-bold transition-colors ${direction === "toOverworld" ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground hover:text-foreground"}`}>
                    Nether → Overworld (× 8)
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-5">
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">{fromLabel} X</label>
                    <input type="number" step="1" placeholder="800" className="tool-calc-input w-full" value={x} onChange={e => setX(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">{fromLabel} Z</label>
                    <input type="number" step="1" placeholder="-400" className="tool-calc-input w-full" value={z} onChange={e => setZ(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Y (optional)</label>
                    <input type="number" step="1" placeholder="64" className="tool-calc-input w-full" value={y} onChange={e => setY(e.target.value)} />
                  </div>
                </div>

                {error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{error}</div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">{toLabel} X</div>
                    <div className="text-lg font-black text-red-600 dark:text-red-400">{result ? fmtCoord(result.blockX) : "--"}</div>
                    {result && result.exactX !== result.blockX && <div className="text-xs text-muted-foreground mt-0.5">exact: {result.exactX}</div>}
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">{toLabel} Z</div>
                    <div className="text-lg font-black text-orange-600 dark:text-orange-400">{result ? fmtCoord(result.blockZ) : "--"}</div>
                    {result && result.exactZ !== result.blockZ && <div className="text-xs text-muted-foreground mt-0.5">exact: {result.exactZ}</div>}
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">{toLabel} Y</div>
                    <div className="text-lg font-black text-blue-600 dark:text-blue-400">{result && result.y !== null ? fmtCoord(result.y) : "--"}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">Y is not scaled</div>
                  </div>
                </div>

                {result && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        Build the {toLabel} portal at X {fmtCoord(result.blockX)}, Z {fmtCoord(result.blockZ)}
                        {result.y !== null ? `, around Y ${fmtCoord(result.y)}` : ""}. Block coordinates are floored (rounded toward negative infinity), matching how the game maps a position to a block — so an exact value of -12.5 becomes block -13. Portals search a wide area for a match, but building at the exact converted spot guarantees a clean one-to-one link.
                      </p>
                    </div>
                  </motion.div>
                )}

                <button onClick={copyResult} disabled={!result} className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl disabled:opacity-50 hover:-translate-y-0.5 transition-transform">
                  {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Result</>}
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
                  ["Divide or multiply by 8", "Traveling 1 block in the Nether moves you 8 blocks in the Overworld. To find where a portal belongs in the Nether, divide the Overworld X and Z by 8; going the other way, multiply by 8."],
                  ["Rounding block coordinates", "Portals sit on whole blocks, so fractional results are floored toward negative infinity: 100 ÷ 8 = 12.5 becomes block 12, and -100 ÷ 8 = -12.5 becomes block -13. The exact value is shown under the result when rounding happens."],
                  ["Y height is not scaled", "The 8:1 ratio applies only to X and Z. Keep the same Y on both sides where possible — a big height difference can make a portal link to a different portal that is closer in 3D distance."],
                ].map(([h, p], i) => (
                  <div key={h} className="flex gap-4">
                    <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">{i + 1}</div>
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
                  Your base portal is at Overworld <strong className="text-foreground">X 800, Z -400</strong>. Dividing by 8 gives Nether <strong className="text-foreground">X 100, Z -50</strong> — build there and the portals link one-to-one. A second Overworld portal 1,024 blocks away converts to just 128 Nether blocks away, which is why Nether hubs make long trips short.
                </p>
                <ul className="space-y-2 ml-1">
                  {[
                    "Build both portals manually at converted coordinates; never trust auto-generated ones to link cleanly.",
                    "Keep Overworld portals at least 128 blocks apart (16 in the Nether) or they may cross-link.",
                    "Match Y heights on both sides to avoid linking to a portal above or below.",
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
                <FaqItem q="How do I convert Overworld coordinates to Nether coordinates?" a="Divide X and Z by 8 and keep Y the same. Overworld X 800, Z -400 becomes Nether X 100, Z -50. To go from Nether to Overworld, multiply X and Z by 8 instead." />
                <FaqItem q="Why did my portal link to the wrong place?" a="When you enter a portal, the game searches around the converted coordinates for an existing portal and picks the closest. If your intended portal is missing or another is nearer, it links there — or creates a new one. Building both portals at exact converted coordinates fixes it." />
                <FaqItem q="Does Y level matter for portal linking?" a="Y is not scaled by 8, but it does count in the distance check. Keep both portals at a similar Y so a portal far above or below does not win the link." />
                <FaqItem q="How far apart should portals be?" a="At least 128 blocks apart in the Overworld (16 blocks in the Nether) to avoid cross-linking; more separation is safer for busy hubs." />
                <FaqItem q="How are fractional coordinates rounded?" a="Block coordinates are floored toward negative infinity: 12.5 becomes 12 and -12.5 becomes -13, matching how the game maps positions to blocks. The exact value is shown under each result." />
              </div>
            </section>

            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Building Something Round?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">Get the block pattern and count for any circle diameter with our circle generator.</p>
                <Link href="/gaming/minecraft-circle-calculator" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary font-bold rounded-xl hover:-translate-y-0.5 transition-transform">
                  Circle Generator <ArrowRight className="w-4 h-4" />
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
                  <div className="flex items-center gap-1 text-primary">
                    <Flame className="w-5 h-5" /><ArrowRightLeft className="w-4 h-4" />
                  </div>
                  <h3 className="text-lg font-black text-foreground tracking-tight">Private by Design</h3>
                </div>
                <p className="text-sm text-muted-foreground">Coordinates are converted in your browser. Not affiliated with Mojang or Microsoft.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
