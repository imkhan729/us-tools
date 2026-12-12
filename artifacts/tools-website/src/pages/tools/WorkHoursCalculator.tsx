import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2, Shield,
  Clock, Calculator, Lightbulb, Copy, Check, Briefcase, CalendarDays, DollarSign,
} from "lucide-react";

// Paid hours = (clock out - clock in) - unpaid lunch. If clock out is
// earlier than clock in, the shift is treated as overnight (ends next day).
// Weekly pay applies 1.5x overtime to weekly hours above 40.

function toMinutes(t: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t.trim());
  if (!m) return null;
  const h = Number(m[1]), min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

function fmtHours(hours: number): string {
  const totalMin = Math.round(hours * 60);
  const h = Math.floor(totalMin / 60), m = totalMin % 60;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const num = (n: number, d = 2) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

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
  { title: "Salary Calculator", path: "/finance/online-salary-calculator", icon: <DollarSign className="w-5 h-5" />, color: 152 },
  { title: "Business Days Calculator", path: "/time-date/business-days-calculator", icon: <Briefcase className="w-5 h-5" />, color: 217 },
  { title: "Date Difference Calculator", path: "/time-date/date-difference-calculator", icon: <CalendarDays className="w-5 h-5" />, color: 265 },
  { title: "Percentage Calculator", path: "/math/online-percentage-calculator", icon: <Calculator className="w-5 h-5" />, color: 45 },
];

export default function WorkHoursCalculator() {
  const [clockIn, setClockIn] = useState("09:00");
  const [clockOut, setClockOut] = useState("17:00");
  const [lunch, setLunch] = useState("30");
  const [days, setDays] = useState("5");
  const [rate, setRate] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const { result, error } = useMemo(() => {
    const inMin = toMinutes(clockIn), outMin = toMinutes(clockOut);
    if (inMin === null || outMin === null) return { result: null, error: "Enter valid clock in and clock out times." };
    const lunchMin = Number(lunch), daysPerWeek = Number(days);
    if (!Number.isFinite(lunchMin) || lunchMin < 0 || lunchMin > 720)
      return { result: null, error: "Lunch break must be between 0 and 720 minutes." };
    if (!Number.isFinite(daysPerWeek) || daysPerWeek < 1 || daysPerWeek > 7)
      return { result: null, error: "Days per week must be between 1 and 7." };
    const hourlyRate = rate.trim() === "" ? null : Number(rate);
    if (hourlyRate !== null && (!Number.isFinite(hourlyRate) || hourlyRate < 0))
      return { result: null, error: "Hourly rate must be a number of 0 or more, or left blank." };

    let shiftMin = outMin - inMin;
    const overnight = shiftMin <= 0;
    if (overnight) shiftMin += 24 * 60;
    const paidMin = shiftMin - lunchMin;
    if (paidMin <= 0) return { result: null, error: "The lunch break is longer than the shift — paid hours would be zero or negative." };

    const paidPerDay = paidMin / 60;
    const weeklyHours = paidPerDay * daysPerWeek;
    const overtimeHours = Math.max(0, weeklyHours - 40);
    const regularHours = weeklyHours - overtimeHours;
    const weeklyPay = hourlyRate === null ? null : regularHours * hourlyRate + overtimeHours * hourlyRate * 1.5;
    return { result: { shiftMin, paidPerDay, weeklyHours, overtimeHours, regularHours, weeklyPay, overnight, hourlyRate }, error: "" };
  }, [clockIn, clockOut, lunch, days, rate]);

  const copyResult = () => {
    if (!result) return;
    setCopyError("");
    const text = `Work hours: ${fmtHours(result.paidPerDay)} paid per day (${num(result.paidPerDay)} h), ${num(result.weeklyHours)} h/week${result.weeklyPay !== null ? `, estimated weekly pay ${money(result.weeklyPay)}` : ""}.`;
    navigator.clipboard.writeText(text)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => setCopyError("Copy failed — your browser blocked clipboard access."));
  };

  return (
    <Layout>
      <SEO
        title="Work Hours Calculator with Lunch Breaks | US Online Tools"
        description="Work hours calculator with lunch breaks: enter clock in and out times to get paid hours per day, weekly hours and overtime pay over 40 hours. Free."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/time-date" className="text-muted-foreground hover:text-foreground transition-colors">Time &amp; Date Tools</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Work Hours Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Clock className="w-3.5 h-3.5" /> Time &amp; Date Tools
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">
                Work Hours Calculator with Lunch Breaks
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Enter your clock in and clock out times and your unpaid lunch break to see your paid hours per day and per week. Add an hourly rate to estimate weekly pay, including time-and-a-half overtime over 40 hours.
              </p>
            </section>

            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Results update as you type. Overnight shifts are handled automatically.</p>
              </div>
            </section>

            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 217 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Your Shift</h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-5">
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Clock In</label>
                    <input type="time" className="tool-calc-input w-full" value={clockIn} onChange={e => setClockIn(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Clock Out</label>
                    <input type="time" className="tool-calc-input w-full" value={clockOut} onChange={e => setClockOut(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Lunch Break (minutes)</label>
                    <input type="number" min="0" max="720" placeholder="30" className="tool-calc-input w-full" value={lunch} onChange={e => setLunch(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Days per Week</label>
                    <input type="number" min="1" max="7" step="0.5" placeholder="5" className="tool-calc-input w-full" value={days} onChange={e => setDays(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Hourly Rate ($) — optional</label>
                    <input type="number" min="0" step="0.01" placeholder="e.g. 20" className="tool-calc-input w-full" value={rate} onChange={e => setRate(e.target.value)} />
                  </div>
                </div>

                {error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{error}</div>
                )}
                {result?.overnight && (
                  <div className="mb-4 p-4 rounded-xl bg-blue-500/10 border border-blue-500/30 text-sm font-bold text-blue-700 dark:text-blue-300">
                    Overnight shift detected — clock out is treated as the next day.
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Paid Hours / Day</div>
                    <div className="text-lg font-black text-blue-600 dark:text-blue-400">{result ? fmtHours(result.paidPerDay) : "--"}</div>
                    {result && <div className="text-xs text-muted-foreground mt-0.5">{num(result.paidPerDay)} decimal hours</div>}
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Hours / Week</div>
                    <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">{result ? `${num(result.weeklyHours)} h` : "--"}</div>
                    {result && result.overtimeHours > 0 && <div className="text-xs text-muted-foreground mt-0.5">incl. {num(result.overtimeHours)} h overtime</div>}
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Est. Weekly Pay</div>
                    <div className="text-lg font-black text-amber-600 dark:text-amber-400">
                      {result?.weeklyPay !== null && result?.weeklyPay !== undefined ? money(result.weeklyPay) : "--"}
                    </div>
                    {result && result.weeklyPay === null && <div className="text-xs text-muted-foreground mt-0.5">add an hourly rate</div>}
                  </div>
                </div>

                {result && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        Your shift spans {fmtHours(result.shiftMin / 60)}; after the unpaid lunch break that is {fmtHours(result.paidPerDay)} paid per day and {num(result.weeklyHours)} hours a week.
                        {result.overtimeHours > 0
                          ? ` ${num(result.overtimeHours)} of those hours are over 40, so they are paid at 1.5x in the estimate.`
                          : " That is under 40 hours, so no overtime applies."}
                      </p>
                    </div>
                  </motion.div>
                )}

                <button onClick={copyResult} disabled={!result} className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl disabled:opacity-50 hover:-translate-y-0.5 transition-transform">
                  {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Result</>}
                </button>
                {copyError && <p className="text-sm font-medium text-red-500 mt-2">{copyError}</p>}
              </div>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">How It Works</h2>
              <div className="space-y-5">
                {[
                  ["Paid hours per day", "Paid hours = (clock out − clock in) − lunch break. A 9:00 AM to 5:00 PM shift is 8 hours; minus a 30-minute unpaid lunch, you are paid for 7.5 hours. If clock out is earlier than clock in, the shift is treated as overnight and ends the next day."],
                  ["Weekly hours", "Weekly hours = paid hours per day × days per week. Five 7.5-hour days give 37.5 hours a week."],
                  ["Overtime pay estimate", "Weekly pay = (regular hours × rate) + (hours over 40 × rate × 1.5), the standard US time-and-a-half rule for non-exempt employees. It is a gross estimate before taxes and deductions."],
                ].map(([h, p], i) => (
                  <div key={h} className="flex gap-4">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">{i + 1}</div>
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
                  You clock in at 9:00 AM, clock out at 5:00 PM, and take a 30-minute unpaid lunch, five days a week. That is 8 hours on site minus 0.5 hours of lunch = <strong className="text-foreground">7.5 paid hours a day</strong>, or <strong className="text-foreground">37.5 hours a week</strong>. At $20 an hour, gross weekly pay is about $750 with no overtime.
                </p>
                <p>
                  Working six of those days instead gives 45 hours: 40 regular hours plus 5 overtime hours at $30, for an estimated $950 gross. Overnight shifts work the same way — 10:00 PM to 6:00 AM with a 30-minute lunch is also 7.5 paid hours.
                </p>
                <ul className="space-y-2 ml-1">
                  {[
                    "Paid lunch? Enter 0 lunch minutes — the whole shift counts as paid time.",
                    "Short paid rest breaks usually stay on the clock; only subtract unpaid breaks.",
                    "Employers often round to the nearest quarter hour; check your pay stub policy.",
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
                <FaqItem q="How do I calculate work hours with a lunch break?" a="Subtract your clock in time from your clock out time, then subtract the unpaid lunch break. 9:00 AM to 5:00 PM is 8 hours; minus a 30-minute lunch leaves 7.5 paid hours." />
                <FaqItem q="Does an unpaid lunch break count toward overtime?" a="No. Overtime is based on hours actually worked (paid hours). A 45-hour week on site with five 30-minute unpaid lunches is 42.5 paid hours, so 2.5 hours are overtime." />
                <FaqItem q="How does the calculator handle overnight shifts?" a="If clock out is earlier than clock in, the shift is treated as ending the next day. 10:00 PM to 6:00 AM is an 8-hour shift before lunch." />
                <FaqItem q="What is 7.5 hours in decimal and minutes?" a="7.5 decimal hours is 7 hours 30 minutes. Each 0.25 of an hour is 15 minutes, so 7.75 hours is 7 hours 45 minutes." />
                <FaqItem q="Is the weekly pay figure before or after tax?" a="It is a gross estimate — regular hours at your rate plus hours over 40 at 1.5x — before taxes, insurance, and other deductions." />
              </div>
            </section>

            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Need More Time &amp; Pay Tools?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">Convert salary to hourly pay, count business days, and more — all free, all instant.</p>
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
                <p className="text-sm text-muted-foreground">Everything runs in your browser — your hours and pay rate never leave your device.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
