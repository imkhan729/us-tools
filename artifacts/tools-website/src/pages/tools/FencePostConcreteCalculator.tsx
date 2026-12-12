import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight,
  Zap, CheckCircle2, Smartphone, Shield, Clock,
  Calculator, Lightbulb, Copy, Check,
  Fence, Ruler, Box, Leaf, Mountain,
} from "lucide-react";

// ── Calculator Logic ──
// Standard pre-mixed concrete yields (cubic feet per bag, as mixed).
const BAG_SIZES = [
  { value: "40", label: "40 lb bag — yields 0.30 cu ft", yieldCuFt: 0.3 },
  { value: "60", label: "60 lb bag — yields 0.45 cu ft", yieldCuFt: 0.45 },
  { value: "80", label: "80 lb bag — yields 0.60 cu ft", yieldCuFt: 0.6 },
] as const;

type BagSize = (typeof BAG_SIZES)[number]["value"];

function useFencePostCalc() {
  const [posts, setPosts] = useState("");
  const [holeDiameterIn, setHoleDiameterIn] = useState("");
  const [holeDepthIn, setHoleDepthIn] = useState("");
  const [postWidthIn, setPostWidthIn] = useState("3.5");
  const [bagSize, setBagSize] = useState<BagSize>("80");

  const error = useMemo(() => {
    if (posts.trim() !== "" && (!Number.isFinite(Number(posts)) || !Number.isInteger(Number(posts)) || Number(posts) <= 0))
      return "Number of posts must be a whole number greater than 0.";
    const positive = (v: string, label: string) =>
      v.trim() !== "" && (!Number.isFinite(Number(v)) || Number(v) <= 0)
        ? `${label} must be greater than 0.`
        : "";
    const e = positive(holeDiameterIn, "Hole diameter") || positive(holeDepthIn, "Hole depth") || positive(postWidthIn, "Post width");
    if (e) return e;
    const diameter = parseFloat(holeDiameterIn);
    const postWidth = parseFloat(postWidthIn);
    // A square post fits in a round hole only if the hole clears its diagonal.
    if (Number.isFinite(diameter) && Number.isFinite(postWidth) && diameter > 0 && postWidth > 0 && diameter <= postWidth * Math.SQRT2)
      return `Hole is too small: a ${postWidth} in square post needs a hole wider than its ${(postWidth * Math.SQRT2).toFixed(2)} in diagonal. Widen the hole or check the post width (a nominal 4×4 is actually 3.5 in).`;
    return "";
  }, [posts, holeDiameterIn, holeDepthIn, postWidthIn]);

  const result = useMemo(() => {
    if (error) return null;
    const postCount = parseFloat(posts);
    const diameter = parseFloat(holeDiameterIn);
    const depth = parseFloat(holeDepthIn);
    const postWidth = parseFloat(postWidthIn);
    if (![postCount, diameter, depth, postWidth].every(Number.isFinite)) return null;
    if (postCount <= 0 || diameter <= 0 || depth <= 0 || postWidth <= 0) return null;

    const bag = BAG_SIZES.find(b => b.value === bagSize) ?? BAG_SIZES[2];
    // Cubic inches per hole, minus the square post occupying the full depth.
    const holeCuIn = Math.PI * (diameter / 2) ** 2 * depth;
    const postCuIn = postWidth * postWidth * depth;
    const perPostCuFt = (holeCuIn - postCuIn) / 1728;
    if (!Number.isFinite(perPostCuFt) || perPostCuFt <= 0) return null;
    const totalCuFt = perPostCuFt * postCount;
    return {
      perPostCuFt,
      totalCuFt,
      totalCuYd: totalCuFt / 27,
      bags: Math.ceil(totalCuFt / bag.yieldCuFt),
      bagsPerPost: perPostCuFt / bag.yieldCuFt,
      yieldCuFt: bag.yieldCuFt,
      postCount,
    };
  }, [posts, holeDiameterIn, holeDepthIn, postWidthIn, bagSize, error]);

  return {
    posts, setPosts, holeDiameterIn, setHoleDiameterIn,
    holeDepthIn, setHoleDepthIn, postWidthIn, setPostWidthIn,
    bagSize, setBagSize, result, error,
  };
}

// ── Result Insight Component ──
function ResultInsight({ result }: { result: { perPostCuFt: number; totalCuFt: number; bags: number; yieldCuFt: number; postCount: number } | null }) {
  if (!result) return null;
  const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const message = `Each post hole takes about ${fmt(result.perPostCuFt)} cu ft of concrete after subtracting the post itself, so ${result.postCount} post${result.postCount !== 1 ? "s" : ""} need ${fmt(result.totalCuFt)} cu ft in total — buy ${result.bags} bag${result.bags !== 1 ? "s" : ""} at ${result.yieldCuFt.toFixed(2)} cu ft per bag. Consider one spare bag: holes are rarely perfectly round, and returning an unopened bag is easier than a second trip.`;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20"
    >
      <div className="flex gap-2 items-start">
        <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
        <p className="text-sm text-foreground/80 leading-relaxed">{message}</p>
      </div>
    </motion.div>
  );
}

// ── FAQ Item Component ──
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-xl overflow-hidden bg-card hover:border-primary/40 transition-colors">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-4 p-5 text-left"
      >
        <span className="text-base font-bold text-foreground leading-snug">{q}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} className="flex-shrink-0 text-primary">
          <ChevronDown className="w-5 h-5" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <p className="px-5 pb-5 text-muted-foreground leading-relaxed border-t border-border pt-4">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Related Tools ──
const RELATED_TOOLS = [
  { title: "Concrete Calculator", path: "/construction/concrete-calculator", icon: <Calculator className="w-5 h-5" />, color: 25 },
  { title: "Gravel Calculator", path: "/construction/gravel-calculator", icon: <Mountain className="w-5 h-5" />, color: 45 },
  { title: "Mulch Calculator", path: "/construction/mulch-calculator", icon: <Leaf className="w-5 h-5" />, color: 130 },
  { title: "Length Converter", path: "/conversion/online-length-converter", icon: <Ruler className="w-5 h-5" />, color: 265 },
];

// ── Main Component ──
export default function FencePostConcreteCalculator() {
  const calc = useFencePostCalc();
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => {});
  };

  const fmt = (n: number | null) => {
    if (n === null || !Number.isFinite(n)) return "--";
    return n.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  };

  return (
    <Layout>
      <SEO
        title="Fence Post Concrete Calculator - How Many Bags Per Post? | Free Tool"
        description="Free fence post concrete calculator. Enter number of posts, hole diameter and depth, post width, and bag size (40, 60, or 80 lb) to get total cubic feet and bags needed, with the post volume subtracted. Instant, no signup."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

        {/* ── BREADCRUMB ── */}
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Fence Post Concrete Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ── LEFT COLUMN (Main Content) ── */}
          <div className="lg:col-span-2 space-y-10">

            {/* ── 1. PAGE HEADER ── */}
            <section>
              <div className="inline-flex items-center gap-1.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Fence className="w-3.5 h-3.5" />
                Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">
                Fence Post Concrete Calculator
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Work out how many bags of concrete you need to set your fence posts. The calculator subtracts the volume of the post itself, so you do not over-buy — free, instant, and no signup needed.
              </p>
            </section>

            {/* ── 2. QUICK ACTION ── */}
            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Enter your post and hole details below — results update as you type. No button needed.</p>
              </div>
            </section>

            {/* ── 3. TOOL SECTION ── */}
            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 40 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Concrete Bags for Fence Posts</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Number of Posts</label>
                    <input type="number" min="1" step="1" placeholder="10" className="tool-calc-input w-full" value={calc.posts} onChange={e => calc.setPosts(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Bag Size (yield)</label>
                    <select
                      className="tool-calc-input w-full"
                      value={calc.bagSize}
                      onChange={e => calc.setBagSize(e.target.value as BagSize)}
                    >
                      {BAG_SIZES.map(b => (
                        <option key={b.value} value={b.value}>{b.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Hole Diameter (inches)</label>
                    <input type="number" min="0" step="any" placeholder="12" className="tool-calc-input w-full" value={calc.holeDiameterIn} onChange={e => calc.setHoleDiameterIn(e.target.value)} />
                    <p className="text-xs text-muted-foreground mt-1.5">Rule of thumb: about 3× the post width.</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Hole Depth (inches)</label>
                    <input type="number" min="0" step="any" placeholder="24" className="tool-calc-input w-full" value={calc.holeDepthIn} onChange={e => calc.setHoleDepthIn(e.target.value)} />
                    <p className="text-xs text-muted-foreground mt-1.5">Below your local frost line; often 24–36 in.</p>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Post Width (inches, actual)</label>
                    <input type="number" min="0" step="any" placeholder="3.5" className="tool-calc-input w-full" value={calc.postWidthIn} onChange={e => calc.setPostWidthIn(e.target.value)} />
                    <p className="text-xs text-muted-foreground mt-1.5">Square post assumed. A nominal 4×4 is actually 3.5 in; a nominal 6×6 is 5.5 in.</p>
                  </div>
                </div>

                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Bags to Buy</div>
                    <div className="text-lg font-black text-orange-600 dark:text-orange-400">
                      {calc.result ? calc.result.bags.toLocaleString() : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Total (cu ft)</div>
                    <div className="text-lg font-black text-blue-600 dark:text-blue-400">
                      {calc.result ? fmt(calc.result.totalCuFt) : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Per Post (cu ft)</div>
                    <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                      {calc.result ? fmt(calc.result.perPostCuFt) : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Bags / Post</div>
                    <div className="text-lg font-black text-purple-600 dark:text-purple-400">
                      {calc.result ? fmt(calc.result.bagsPerPost) : "--"}
                    </div>
                  </div>
                </div>

                <ResultInsight result={calc.result} />
              </div>
            </section>

            {/* ── 5. HOW IT WORKS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">How It Works</h2>
              <div className="space-y-5">
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">1</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Hole Volume</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Each round hole is a cylinder: <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">π × (diameter ÷ 2)² × depth</code> in cubic inches, divided by 1,728 to get cubic feet.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Subtract the Post</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">The square post displaces concrete: <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">post width² × depth</code> is subtracted from every hole, assuming the post runs the full depth of the hole. Use the actual post width — 3.5 in for a nominal 4×4, 5.5 in for a 6×6.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Bag Count</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Standard yields: a 40 lb bag makes about 0.30 cu ft, a 60 lb bag 0.45 cu ft, and an 80 lb bag 0.60 cu ft. <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Bags = total cu ft ÷ yield</code>, rounded up. Buying one spare bag is cheap insurance against over-dug holes.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* ── 6. REAL-LIFE EXAMPLES ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Real-Life Examples</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Fence className="w-4 h-4 text-amber-500" />
                    <h4 className="font-bold text-foreground text-sm">Typical 4×4 Post</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">One 3.5 in post in a 12 in × 24 in hole takes <strong className="text-foreground">1.40 cu ft</strong> — about <strong className="text-foreground">2.33 bags</strong> of 80 lb mix, so buy 3 for a single post.</p>
                </div>
                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Box className="w-4 h-4 text-blue-500" />
                    <h4 className="font-bold text-foreground text-sm">10-Post Fence Run</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">Ten of those same holes need <strong className="text-foreground">14.01 cu ft</strong> total, which is <strong className="text-foreground">24 bags</strong> of 80 lb concrete mix.</p>
                </div>
                <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Ruler className="w-4 h-4 text-purple-500" />
                    <h4 className="font-bold text-foreground text-sm">Smaller Holes, 60 lb Bags</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">Eight 3.5 in posts in 10 in × 24 in holes need <strong className="text-foreground">7.37 cu ft</strong>, or <strong className="text-foreground">17 bags</strong> of 60 lb mix.</p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Calculator className="w-4 h-4 text-emerald-500" />
                    <h4 className="font-bold text-foreground text-sm">Heavy 6×6 Gate Posts</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">Twenty 5.5 in posts in 12 in × 30 in holes need <strong className="text-foreground">28.77 cu ft</strong> (about 1.07 cu yd), or <strong className="text-foreground">48 bags</strong> of 80 lb mix.</p>
                </div>
              </div>
            </section>

            {/* ── 7. BENEFITS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Why Use This Calculator?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { icon: <Zap className="w-4 h-4" />, text: "Instant bag count as you type" },
                  { icon: <CheckCircle2 className="w-4 h-4" />, text: "Post volume subtracted automatically" },
                  { icon: <Shield className="w-4 h-4" />, text: "No data collection or tracking" },
                  { icon: <Smartphone className="w-4 h-4" />, text: "Works perfectly on mobile devices" },
                  { icon: <Clock className="w-4 h-4" />, text: "40, 60, and 80 lb bag yields stated" },
                  { icon: <Calculator className="w-4 h-4" />, text: "Per-post and total cubic feet shown" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="text-primary">{item.icon}</div>
                    <span className="text-sm font-medium text-foreground">{item.text}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* ── 9. SEO CONTENT ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">How Many Bags of Concrete Per Fence Post?</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed text-[15px]">
                <p>
                  The honest answer is: it depends on the hole. A common setup — a nominal 4×4 post (actually 3.5 inches square) in a 12-inch diameter, 24-inch deep hole — needs about 1.40 cubic feet of concrete once you subtract the post itself. That is roughly two and a third 80 lb bags per post, so most people buy 3 bags for one post or plan on about 2.4 bags per post across a whole fence line. Smaller 10-inch holes drop that to under 1 cubic foot per post.
                </p>
                <p>
                  Many online charts skip the post subtraction and overstate the concrete by 10–15%. This calculator does the full geometry: cylinder volume for the round hole, minus the square post occupying the full depth, multiplied by your post count, then divided by the yield of the bag size you choose — 0.30 cu ft for 40 lb, 0.45 for 60 lb, and 0.60 for 80 lb bags.
                </p>

                <h3 className="text-xl font-bold text-foreground pt-2">Sizing the Hole</h3>
                <ul className="space-y-2 ml-1">
                  {[
                    "Diameter: about three times the post width is a common rule of thumb (roughly 10–12 in for a 4×4)",
                    "Depth: at least a third of the post's above-ground height, and below the local frost line to prevent heaving",
                    "Gate and corner posts carry more load — wider, deeper holes are cheap insurance",
                    "Bell out the bottom slightly in loose soil for extra holding power, and allow extra concrete for it",
                    "Buy one spare bag; unopened bags can usually be returned, an under-filled hole cannot be fixed later",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* ── 10. FAQ ── */}
            <section>
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Frequently Asked Questions</h2>
              <div className="space-y-3">
                <FaqItem
                  q="How many 80 lb bags of concrete do I need per fence post?"
                  a="For a typical 4×4 post (3.5 in actual) in a 12 in diameter, 24 in deep hole: about 1.40 cu ft, which is 2.33 bags at 0.60 cu ft per 80 lb bag — buy 3 for a single post. Smaller holes or shallower depths need less; enter your exact dimensions above for a precise count."
                />
                <FaqItem
                  q="Why does the calculator subtract the post?"
                  a="Because the post occupies space in the hole that concrete cannot fill. A 3.5 in square post 24 in deep displaces about 0.17 cu ft — roughly a quarter of an 80 lb bag per post. Across a long fence that adds up to several bags you do not need to buy."
                />
                <FaqItem
                  q="What size hole should I dig for a 4×4 fence post?"
                  a="A common rule is a diameter about three times the post width — roughly 10–12 inches — and a depth of at least one third of the above-ground post height, below the frost line. Many areas land at 24–36 inches deep. Check local code and frost depth for your region."
                />
                <FaqItem
                  q="Should I use 40, 60, or 80 lb bags?"
                  a="80 lb bags are cheapest per cubic foot but heavy to lift and mix. 60 lb bags are a popular middle ground, and 40 lb bags suit small jobs or anyone who should not lift 80 lb repeatedly. Yields used here: 0.30, 0.45, and 0.60 cu ft respectively."
                />
                <FaqItem
                  q="What if my post is round, or the hole is square?"
                  a="This calculator assumes a round hole and a square post, the most common fence setup. For a round post, enter a post width whose square matches the post's cross-section area, or simply treat the result as a close estimate and keep the spare bag."
                />
                <FaqItem
                  q="Is this fence post concrete calculator free to use?"
                  a="100% free with no ads, no signup, and no data collection. It runs entirely in your browser — your project details never leave your device."
                />
              </div>
            </section>

            {/* ── 11. FINAL CTA ── */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Need More Construction Calculators?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">
                  Explore 400+ free tools including concrete, gravel, and mulch calculators, length converters, and more — all free, all instant.
                </p>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary font-bold rounded-xl hover:-translate-y-0.5 transition-transform"
                >
                  Explore All Tools <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </section>
          </div>

          {/* ── RIGHT SIDEBAR ── */}
          <div className="space-y-6">
            <div className="sticky top-28 space-y-6">

              {/* ── 8. RELATED TOOLS ── */}
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="text-lg font-black text-foreground tracking-tight mb-4">Related Tools</h3>
                <div className="space-y-2">
                  {RELATED_TOOLS.map((tool) => (
                    <Link
                      key={tool.path}
                      href={tool.path}
                      className="group flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-all"
                    >
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-white flex-shrink-0"
                        style={{ background: `linear-gradient(135deg, hsl(${tool.color} 70% 55%), hsl(${tool.color} 75% 42%))` }}
                      >
                        {tool.icon}
                      </div>
                      <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors leading-snug">
                        {tool.title}
                      </span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary ml-auto opacity-0 group-hover:opacity-100 transition-all" />
                    </Link>
                  ))}
                </div>
              </div>

              {/* Share Card */}
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="text-lg font-black text-foreground tracking-tight mb-2">Share This Tool</h3>
                <p className="text-sm text-muted-foreground mb-4">Help others work out how many bags of concrete their fence needs.</p>
                <button
                  onClick={copyLink}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:-translate-y-0.5 active:translate-y-0 transition-transform"
                >
                  {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Link</>}
                </button>
              </div>

              {/* Quick Links */}
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="text-lg font-black text-foreground tracking-tight mb-4">On This Page</h3>
                <div className="space-y-1.5">
                  {["Calculator", "How It Works", "Examples", "Benefits", "FAQ"].map((label) => (
                    <a
                      key={label}
                      href={`#${label.toLowerCase().replace(/\s/g, "-")}`}
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary font-medium py-1 transition-colors"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-primary/30" />
                      {label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
