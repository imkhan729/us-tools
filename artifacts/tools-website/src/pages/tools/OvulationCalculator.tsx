import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2, Smartphone, Shield, Clock, Heart, Lightbulb, Copy, Check, Activity, Calculator, Scale, CalendarDays, AlertTriangle } from "lucide-react";

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (<div className="border border-border rounded-xl overflow-hidden bg-card hover:border-primary/40 transition-colors"><button onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between gap-4 p-5 text-left"><span className="text-base font-bold text-foreground leading-snug">{q}</span><motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} className="flex-shrink-0 text-primary"><ChevronDown className="w-5 h-5" /></motion.span></button><AnimatePresence initial={false}>{open && (<motion.div key="answer" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden"><p className="px-5 pb-5 text-muted-foreground leading-relaxed border-t border-border pt-4">{a}</p></motion.div>)}</AnimatePresence></div>);
}

const RELATED_TOOLS = [
  { title: "BMI Calculator", path: "/health/online-bmi-calculator", icon: <Scale className="w-5 h-5" />, color: 340 },
  { title: "BMR Calculator", path: "/health/online-bmr-calculator", icon: <Activity className="w-5 h-5" />, color: 25 },
  { title: "Body Fat Calculator", path: "/health/body-fat-calculator", icon: <Heart className="w-5 h-5" />, color: 152 },
  { title: "Age Calculator", path: "/time-date/online-age-calculator", icon: <Clock className="w-5 h-5" />, color: 217 },
  { title: "Date Difference Calculator", path: "/time-date/date-difference-calculator", icon: <CalendarDays className="w-5 h-5" />, color: 265 },
  { title: "Percentage Calculator", path: "/math/online-percentage-calculator", icon: <Calculator className="w-5 h-5" />, color: 45 },
];

// All date math is done on UTC calendar dates, so daylight-saving changes
// can never shift an estimated date by a day.
interface DateParts { y: number; m: number; d: number }
const isLeapYear = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysInMonth = (y: number, m: number) => [31, isLeapYear(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
function parseDateParts(value: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const parts = { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
  if (parts.m < 1 || parts.m > 12 || parts.d < 1 || parts.d > daysInMonth(parts.y, parts.m)) return null;
  return parts;
}
const toUtcMs = (p: DateParts) => Date.UTC(p.y, p.m - 1, p.d);
const addDaysUtc = (p: DateParts, days: number) => new Date(toUtcMs(p) + days * 86400000);
const fmtDate = (date: Date) =>
  date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default function OvulationCalculator() {
  const [lmp, setLmp] = useState("");
  const [cycleLength, setCycleLength] = useState("28");
  const [lutealLength, setLutealLength] = useState("14");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const copyLink = () => {
    setCopyError("");
    navigator.clipboard.writeText(window.location.href)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => setCopyError("Copy failed — your browser blocked clipboard access."));
  };

  const { result, error, warning } = useMemo(() => {
    const cycle = Number(cycleLength);
    const luteal = Number(lutealLength);
    if (!lmp) return { result: null, error: "", warning: "" };
    const start = parseDateParts(lmp);
    if (!start) return { result: null, error: "Please enter a valid date for the first day of your last period.", warning: "" };
    if (!Number.isInteger(cycle) || cycle < 21 || cycle > 35)
      return { result: null, error: "Cycle length must be a whole number between 21 and 35 days. If your cycles are regularly outside this range, please talk to a healthcare professional.", warning: "" };
    if (!Number.isInteger(luteal) || luteal < 10 || luteal > 16)
      return { result: null, error: "Luteal phase length must be a whole number between 10 and 16 days (14 is typical).", warning: "" };
    if (cycle - luteal < 1)
      return { result: null, error: "Cycle length must be longer than the luteal phase.", warning: "" };

    // Day 1 of the cycle is the first day of the last period (LMP).
    // Ovulation falls (cycle - luteal) on the cycle-day count, i.e.
    // LMP + (cycle - luteal - 1) calendar days: a 28-day cycle with a
    // 14-day luteal phase ovulates on day 14 (LMP + 13 days).
    const ovulationOffset = cycle - luteal - 1;
    const ovulation = addDaysUtc(start, ovulationOffset);
    const fertileStart = addDaysUtc(start, ovulationOffset - 5);
    const fertileEnd = addDaysUtc(start, ovulationOffset + 1);
    const nextPeriod = addDaysUtc(start, cycle);

    const now = new Date();
    const todayMs = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    let warning = "";
    if (toUtcMs(start) > todayMs)
      warning = "That date is in the future — enter the first day of your most recent period for a useful estimate.";
    else if (nextPeriod.getTime() < todayMs)
      warning = "Your next period estimate is already in the past — enter the first day of your most recent period to estimate the current cycle.";

    return {
      result: { ovulation, fertileStart, fertileEnd, nextPeriod, cycleDay: cycle - luteal },
      error: "",
      warning,
    };
  }, [lmp, cycleLength, lutealLength]);

  return (
    <Layout>
      <SEO title="Ovulation Calculator - Free Fertile Window Calculator" description="Free ovulation calculator: estimate your ovulation date, fertile window, and next period from the first day of your last period and your cycle length. No signup required." canonical="https://usonlinetools.com/calculators/ovulation-calculator/" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8"><Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link><ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} /><Link href="/category/health" className="text-muted-foreground hover:text-foreground transition-colors">Health & Fitness</Link><ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} /><span className="text-foreground">Ovulation Calculator</span></nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-red-500/10 text-red-600 dark:text-red-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4"><Heart className="w-3.5 h-3.5" /> Health & Fitness</div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">Ovulation Calculator</h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">Estimate your ovulation date and fertile window from the first day of your last period and your usual cycle length.</p>
            </section>

            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15"><div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0"><Zap className="w-5 h-5 text-primary" /></div><div><p className="font-bold text-foreground text-sm">Instant estimate</p><p className="text-muted-foreground text-sm">Pick a date below — your fertile window updates automatically.</p></div></section>

            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 340 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5"><div className="tool-calc-number">1</div><h3 className="text-lg font-bold text-foreground">Ovulation Calculator</h3></div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                  <div><label className="text-sm font-semibold text-muted-foreground mb-1.5 block">First Day of Last Period</label><input type="date" className="tool-calc-input w-full" value={lmp} onChange={e => setLmp(e.target.value)} /></div>
                  <div><label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Cycle Length (days, 21–35)</label><input type="number" min="21" max="35" step="1" className="tool-calc-input w-full" value={cycleLength} onChange={e => setCycleLength(e.target.value)} /></div>
                  <div><label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Luteal Phase (days)</label><input type="number" min="10" max="16" step="1" className="tool-calc-input w-full" value={lutealLength} onChange={e => setLutealLength(e.target.value)} /></div>
                </div>
                <p className="text-xs text-muted-foreground mb-5">Cycle length is the number of days from the first day of one period to the first day of the next (28 is average). The luteal phase — ovulation to the next period — is typically about 14 days.</p>

                {error && (
                  <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-center" role="alert">
                    <p className="font-bold text-red-500 text-sm">{error}</p>
                  </div>
                )}
                {warning && (
                  <div className="mb-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex gap-2 items-start" role="alert">
                    <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    <p className="font-medium text-amber-600 dark:text-amber-400 text-sm">{warning}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="tool-calc-result text-center"><div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Estimated Ovulation</div><div className="text-lg font-black text-emerald-600 dark:text-emerald-400">{result ? fmtDate(result.ovulation) : "--"}</div>{result && <div className="text-[10px] text-muted-foreground">cycle day {result.cycleDay}</div>}</div>
                  <div className="tool-calc-result text-center"><div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Fertile Window</div><div className="text-lg font-black text-blue-600 dark:text-blue-400">{result ? `${fmtDate(result.fertileStart)} – ${fmtDate(result.fertileEnd)}` : "--"}</div>{result && <div className="text-[10px] text-muted-foreground">5 days before to 1 day after ovulation</div>}</div>
                  <div className="tool-calc-result text-center"><div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Next Period</div><div className="text-lg font-black text-purple-600 dark:text-purple-400">{result ? fmtDate(result.nextPeriod) : "--"}</div></div>
                </div>

                {result && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start"><Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" /><p className="text-sm text-foreground/80 leading-relaxed">With a {cycleLength}-day cycle, ovulation is estimated on <strong>{fmtDate(result.ovulation)}</strong> (cycle day {result.cycleDay}). Your fertile window runs from <strong>{fmtDate(result.fertileStart)}</strong> through <strong>{fmtDate(result.fertileEnd)}</strong>, and your next period is expected around <strong>{fmtDate(result.nextPeriod)}</strong>.</p></div>
                    <button
                      onClick={() => {
                        setCopyError("");
                        navigator.clipboard.writeText(`Estimated ovulation: ${fmtDate(result.ovulation)} (cycle day ${result.cycleDay}). Fertile window: ${fmtDate(result.fertileStart)} - ${fmtDate(result.fertileEnd)}. Next period: ${fmtDate(result.nextPeriod)}.`)
                          .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
                          .catch(() => setCopyError("Copy failed — your browser blocked clipboard access."));
                      }}
                      className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity"
                    >
                      {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Result</>}
                    </button>
                    {copyError && <p className="text-sm font-medium text-red-500 mt-2">{copyError}</p>}
                  </motion.div>
                )}

                <div className="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
                  <p className="text-sm text-foreground/80 leading-relaxed"><strong>Please note:</strong> this calculator gives a calendar-based estimate only. It is not medical advice and must not be used as contraception or to prevent pregnancy. Cycle timing varies — for personal guidance, talk to a healthcare professional.</p>
                </div>
              </div>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">How Ovulation Is Estimated</h2>
              <div className="space-y-5">
                <div className="flex gap-4"><div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">1</div><div><h4 className="font-bold text-foreground mb-1">Day 1 Is the First Day of Your Period</h4><p className="text-muted-foreground text-sm leading-relaxed">Cycle counting starts on the first day of menstrual bleeding. A 28-day cycle runs from that day until the day before your next period starts.</p></div></div>
                <div className="flex gap-4"><div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div><div><h4 className="font-bold text-foreground mb-1">Count Back the Luteal Phase</h4><p className="text-muted-foreground text-sm leading-relaxed">Ovulation is estimated <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">cycle length − luteal phase</code> days into the cycle. With the typical 14-day luteal phase, a 28-day cycle ovulates on day 14, a 30-day cycle on day 16, and a 26-day cycle on day 12.</p></div></div>
                <div className="flex gap-4"><div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div><div><h4 className="font-bold text-foreground mb-1">The Fertile Window</h4><p className="text-muted-foreground text-sm leading-relaxed">Sperm can survive up to about 5 days and the egg about 1 day, so the fertile window is shown from 5 days before ovulation through 1 day after it.</p></div></div>
              </div>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Why Use This Calculator?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[{ icon: <Zap className="w-4 h-4" />, text: "Ovulation, fertile window, and next period in one view" }, { icon: <CheckCircle2 className="w-4 h-4" />, text: "Correct day counting — 28-day cycle = day 14" }, { icon: <Shield className="w-4 h-4" />, text: "100% private — dates never leave your browser" }, { icon: <Smartphone className="w-4 h-4" />, text: "Works on phone, tablet, and desktop" }, { icon: <Clock className="w-4 h-4" />, text: "No signup or downloads required" }, { icon: <Calculator className="w-4 h-4" />, text: "Adjustable cycle and luteal phase lengths" }].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"><div className="text-primary">{item.icon}</div><span className="text-sm font-medium text-foreground">{item.text}</span></div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Frequently Asked Questions</h2>
              <div className="space-y-3">
                <FaqItem q="When do I ovulate with a 28-day cycle?" a="On cycle day 14, counting the first day of your period as day 1. That is 13 calendar days after the first day of your last period, assuming a typical 14-day luteal phase." />
                <FaqItem q="What is the fertile window?" a="The fertile window is the roughly 6-day span when pregnancy is possible: from 5 days before ovulation (sperm can survive that long) through 1 day after ovulation (the egg's lifespan)." />
                <FaqItem q="What if my cycle is not 28 days?" a="Enter your usual cycle length (21–35 days). Ovulation is estimated by counting the luteal phase back from the end of the cycle, so longer cycles ovulate later — for example, day 16 in a 30-day cycle." />
                <FaqItem q="How accurate is this calculator?" a="It is a calendar estimate based on averages. Stress, illness, travel, and natural variation can shift ovulation by several days, and irregular cycles are harder to predict. Ovulation predictor kits and basal body temperature tracking give more direct signals." />
                <FaqItem q="Can I use this calculator as contraception?" a="No. Calendar estimates are not reliable for preventing pregnancy. Please use a proven contraceptive method and talk to a healthcare professional for advice." />
                <FaqItem q="Is this calculator free?" a="100% free. No signup, and your dates never leave your browser." />
              </div>
            </section>

            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10"><h2 className="text-2xl font-black tracking-tight mb-2">More Health & Fitness Tools</h2><p className="text-primary-foreground/80 mb-6 max-w-lg">Try our BMI calculator, BMR calculator, body fat calculator, and more free health tools.</p><Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary font-bold rounded-xl hover:-translate-y-0.5 transition-transform">Explore All Tools <ArrowRight className="w-4 h-4" /></Link></div>
            </section>
          </div>

          <div className="space-y-6"><div className="sticky top-28 space-y-6">
            <div className="bg-card border border-border rounded-2xl p-5"><h3 className="text-lg font-black text-foreground tracking-tight mb-4">Related Tools</h3><div className="space-y-2">{RELATED_TOOLS.map((tool) => (<Link key={tool.path} href={tool.path} className="group flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-all"><div className="w-9 h-9 rounded-lg flex items-center justify-center text-white flex-shrink-0" style={{ background: `linear-gradient(135deg, hsl(${tool.color} 70% 55%), hsl(${tool.color} 75% 42%))` }}>{tool.icon}</div><span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors leading-snug">{tool.title}</span><ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary ml-auto opacity-0 group-hover:opacity-100 transition-all" /></Link>))}</div></div>
            <div className="bg-card border border-border rounded-2xl p-5"><h3 className="text-lg font-black text-foreground tracking-tight mb-2">Share This Tool</h3><p className="text-sm text-muted-foreground mb-4">Help others estimate their fertile window.</p><button onClick={copyLink} className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:-translate-y-0.5 active:translate-y-0 transition-transform">{copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Link</>}</button>{copyError && <p className="text-sm font-medium text-red-500 mt-2">{copyError}</p>}</div>
          </div></div>
        </div>
      </div>
    </Layout>
  );
}
