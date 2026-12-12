import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { ThemeProvider } from "./components/ThemeProvider";
import { lazy, Suspense } from "react";

// Core Pages
import Home from "./pages/Home";
import CategoryPage from "./pages/CategoryPage";
import NotFound from "./pages/not-found";
import { AboutPage, PrivacyPage, TermsPage, MethodologyPage, ContactPage } from "./pages/StaticPages";

// Fully implemented tools
import PercentageCalculator from "./pages/PercentageCalculator";
import PasswordGenerator from "./pages/PasswordGenerator";
import WordCounter from "./pages/WordCounter";
import AgeCalculator from "./pages/AgeCalculator";
import ColorConverter from "./pages/ColorConverter";
import BmiCalculator from "./pages/BmiCalculator";
import TipCalculator from "./pages/TipCalculator";
import DiscountCalculator from "./pages/DiscountCalculator";
import RandomNumberGenerator from "./pages/RandomNumberGenerator";
import TemperatureConverter from "./pages/TemperatureConverter";

// New tool pages
const CompoundInterestCalculator = lazy(() => import("./pages/tools/CompoundInterestCalculator"));
const LoanEmiCalculator = lazy(() => import("./pages/tools/LoanEmiCalculator"));
const SimpleInterestCalculator = lazy(() => import("./pages/tools/SimpleInterestCalculator"));
const JsonFormatter = lazy(() => import("./pages/tools/JsonFormatter"));
const Base64EncoderDecoder = lazy(() => import("./pages/tools/Base64EncoderDecoder"));
const LoremIpsumGenerator = lazy(() => import("./pages/tools/LoremIpsumGenerator"));
const MetaTagGenerator = lazy(() => import("./pages/tools/MetaTagGenerator"));
const CssGradientGenerator = lazy(() => import("./pages/tools/CssGradientGenerator"));
const PasswordStrengthChecker = lazy(() => import("./pages/tools/PasswordStrengthChecker"));
const TwitterCharacterCounter = lazy(() => import("./pages/tools/TwitterCharacterCounter"));
const GpaCalculator = lazy(() => import("./pages/tools/GpaCalculator"));
const BmrCalculator = lazy(() => import("./pages/tools/BmrCalculator"));
const MortgagePaymentCalculator = lazy(() => import("./pages/tools/MortgagePaymentCalculator"));
const LengthConverter = lazy(() => import("./pages/tools/LengthConverter"));
const DateDifferenceCalculator = lazy(() => import("./pages/tools/DateDifferenceCalculator"));
const ConcreteCalculator = lazy(() => import("./pages/tools/ConcreteCalculator"));
const SalaryCalculator = lazy(() => import("./pages/tools/SalaryCalculator"));
const BodyFatCalculator = lazy(() => import("./pages/tools/BodyFatCalculator"));
const HexToRgbConverter = lazy(() => import("./pages/tools/HexToRgbConverter"));
const RoiCalculator = lazy(() => import("./pages/tools/RoiCalculator"));
const OvulationCalculator = lazy(() => import("./pages/tools/OvulationCalculator"));
const NumberToWordsConverter = lazy(() => import("./pages/tools/NumberToWordsConverter"));
const MulchCalculator = lazy(() => import("./pages/tools/MulchCalculator"));
const GravelCalculator = lazy(() => import("./pages/tools/GravelCalculator"));
const FencePostConcreteCalculator = lazy(() => import("./pages/tools/FencePostConcreteCalculator"));
const CubicYardsToTonsConverter = lazy(() => import("./pages/tools/CubicYardsToTonsConverter"));
const SoilCalculator = lazy(() => import("./pages/tools/SoilCalculator"));
const PaverCalculator = lazy(() => import("./pages/tools/PaverCalculator"));
const BusinessDaysCalculator = lazy(() => import("./pages/tools/BusinessDaysCalculator"));
const FinalGradeCalculator = lazy(() => import("./pages/tools/FinalGradeCalculator"));
const DrywallCalculator = lazy(() => import("./pages/tools/DrywallCalculator"));
const LumberCalculator = lazy(() => import("./pages/tools/LumberCalculator"));
const BoardFootCalculator = lazy(() => import("./pages/tools/BoardFootCalculator"));
const DeckCalculator = lazy(() => import("./pages/tools/DeckCalculator"));
const StairCalculator = lazy(() => import("./pages/tools/StairCalculator"));
const TileCalculator = lazy(() => import("./pages/tools/TileCalculator"));
const FlooringCalculator = lazy(() => import("./pages/tools/FlooringCalculator"));
const PaintCalculator = lazy(() => import("./pages/tools/PaintCalculator"));
const InsulationCalculator = lazy(() => import("./pages/tools/InsulationCalculator"));
const BrickCalculator = lazy(() => import("./pages/tools/BrickCalculator"));
const ConcreteBlockCalculator = lazy(() => import("./pages/tools/ConcreteBlockCalculator"));
const RebarCalculator = lazy(() => import("./pages/tools/RebarCalculator"));
const WeightedGradeCalculator = lazy(() => import("./pages/tools/WeightedGradeCalculator"));
const GradeCalculator = lazy(() => import("./pages/tools/GradeCalculator"));
const PercentErrorCalculator = lazy(() => import("./pages/tools/PercentErrorCalculator"));
const FractionCalculator = lazy(() => import("./pages/tools/FractionCalculator"));
const WorkHoursCalculator = lazy(() => import("./pages/tools/WorkHoursCalculator"));
const MarkupCalculator = lazy(() => import("./pages/tools/MarkupCalculator"));
const ProfitMarginCalculator = lazy(() => import("./pages/tools/ProfitMarginCalculator"));
const BreakEvenCalculator = lazy(() => import("./pages/tools/BreakEvenCalculator"));
const MinecraftCircleCalculator = lazy(() => import("./pages/tools/MinecraftCircleCalculator"));
const MinecraftNetherPortalCalculator = lazy(() => import("./pages/tools/MinecraftNetherPortalCalculator"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: false,
    },
  },
});

function LazyWrap({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="min-h-screen bg-background" />}>{children}</Suspense>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />

      {/* Category pages */}
      <Route path="/category/:id" component={CategoryPage} />
      <Route path="/about" component={AboutPage} />
        <Route path="/methodology" component={MethodologyPage} />
        <Route path="/contact" component={ContactPage} />
      <Route path="/privacy-policy" component={PrivacyPage} />
      <Route path="/terms-of-service" component={TermsPage} />
      <Route path="/calculators/ovulation-calculator">{() => <LazyWrap><OvulationCalculator /></LazyWrap>}</Route>
      <Route path="/calculators/ovulation-calculator/">{() => <LazyWrap><OvulationCalculator /></LazyWrap>}</Route>

      {/* Legacy /tools/ routes (redirect-friendly) */}
      <Route path="/tools/percentage-calculator" component={PercentageCalculator} />
      <Route path="/tools/password-generator" component={PasswordGenerator} />
      <Route path="/tools/word-counter" component={WordCounter} />
      <Route path="/tools/age-calculator" component={AgeCalculator} />
      <Route path="/tools/color-converter" component={ColorConverter} />
      <Route path="/tools/bmi-calculator" component={BmiCalculator} />
      <Route path="/tools/tip-calculator" component={TipCalculator} />
      <Route path="/tools/discount-calculator" component={DiscountCalculator} />
      <Route path="/tools/random-number-generator" component={RandomNumberGenerator} />
      <Route path="/tools/temperature-converter" component={TemperatureConverter} />

      {/* New SEO-friendly /:category/:tool routes — existing tools */}
      <Route path="/math/percentage-calculator" component={PercentageCalculator} />
      <Route path="/productivity/password-generator" component={PasswordGenerator} />
      <Route path="/productivity/word-counter" component={WordCounter} />
      <Route path="/time-date/age-calculator" component={AgeCalculator} />
      <Route path="/conversion/color-converter" component={ColorConverter} />
      <Route path="/health/bmi-calculator" component={BmiCalculator} />
      <Route path="/finance/tip-calculator" component={TipCalculator} />
      <Route path="/finance/discount-calculator" component={DiscountCalculator} />
      <Route path="/math/random-number-generator" component={RandomNumberGenerator} />
      <Route path="/conversion/temperature-converter" component={TemperatureConverter} />

      {/* New tool pages */}
      <Route path="/finance/compound-interest-calculator">{() => <LazyWrap><CompoundInterestCalculator /></LazyWrap>}</Route>
      <Route path="/finance/loan-emi-calculator">{() => <LazyWrap><LoanEmiCalculator /></LazyWrap>}</Route>
      <Route path="/finance/simple-interest-calculator">{() => <LazyWrap><SimpleInterestCalculator /></LazyWrap>}</Route>
      <Route path="/developer/json-formatter">{() => <LazyWrap><JsonFormatter /></LazyWrap>}</Route>
      <Route path="/developer/base64-encoder-decoder">{() => <LazyWrap><Base64EncoderDecoder /></LazyWrap>}</Route>
      <Route path="/developer/lorem-ipsum-generator">{() => <LazyWrap><LoremIpsumGenerator /></LazyWrap>}</Route>
      <Route path="/seo/meta-tag-generator">{() => <LazyWrap><MetaTagGenerator /></LazyWrap>}</Route>
      <Route path="/css-design/css-gradient-generator">{() => <LazyWrap><CssGradientGenerator /></LazyWrap>}</Route>
      <Route path="/security/password-strength-checker">{() => <LazyWrap><PasswordStrengthChecker /></LazyWrap>}</Route>
      <Route path="/social-media/twitter-character-counter">{() => <LazyWrap><TwitterCharacterCounter /></LazyWrap>}</Route>
      <Route path="/education/gpa-calculator">{() => <LazyWrap><GpaCalculator /></LazyWrap>}</Route>
      <Route path="/health/bmr-calculator">{() => <LazyWrap><BmrCalculator /></LazyWrap>}</Route>
      <Route path="/finance/mortgage-payment-calculator">{() => <LazyWrap><MortgagePaymentCalculator /></LazyWrap>}</Route>
      <Route path="/conversion/length-converter">{() => <LazyWrap><LengthConverter /></LazyWrap>}</Route>
      <Route path="/time-date/date-difference-calculator">{() => <LazyWrap><DateDifferenceCalculator /></LazyWrap>}</Route>
      <Route path="/construction/concrete-calculator">{() => <LazyWrap><ConcreteCalculator /></LazyWrap>}</Route>
      <Route path="/finance/salary-calculator">{() => <LazyWrap><SalaryCalculator /></LazyWrap>}</Route>
      <Route path="/health/body-fat-calculator">{() => <LazyWrap><BodyFatCalculator /></LazyWrap>}</Route>
      <Route path="/css-design/hex-to-rgb-converter">{() => <LazyWrap><HexToRgbConverter /></LazyWrap>}</Route>
      <Route path="/finance/roi-calculator">{() => <LazyWrap><RoiCalculator /></LazyWrap>}</Route>

      {/* Live canonical keep URLs (online- prefix) */}
      <Route path="/math/online-percentage-calculator" component={PercentageCalculator} />
      <Route path="/security/online-password-generator" component={PasswordGenerator} />
      <Route path="/productivity/online-word-counter" component={WordCounter} />
      <Route path="/time-date/online-age-calculator" component={AgeCalculator} />
      <Route path="/health/online-bmi-calculator" component={BmiCalculator} />
      <Route path="/conversion/online-temperature-converter" component={TemperatureConverter} />
      <Route path="/finance/online-loan-emi-calculator">{() => <LazyWrap><LoanEmiCalculator /></LazyWrap>}</Route>
      <Route path="/finance/online-simple-interest-calculator">{() => <LazyWrap><SimpleInterestCalculator /></LazyWrap>}</Route>
      <Route path="/developer/online-json-formatter">{() => <LazyWrap><JsonFormatter /></LazyWrap>}</Route>
      <Route path="/productivity/base64-encoder-decoder">{() => <LazyWrap><Base64EncoderDecoder /></LazyWrap>}</Route>
      <Route path="/developer/online-lorem-ipsum-generator">{() => <LazyWrap><LoremIpsumGenerator /></LazyWrap>}</Route>
      <Route path="/education/online-gpa-calculator">{() => <LazyWrap><GpaCalculator /></LazyWrap>}</Route>
      <Route path="/health/online-bmr-calculator">{() => <LazyWrap><BmrCalculator /></LazyWrap>}</Route>
      <Route path="/finance/online-mortgage-payment-calculator">{() => <LazyWrap><MortgagePaymentCalculator /></LazyWrap>}</Route>
      <Route path="/conversion/online-length-converter">{() => <LazyWrap><LengthConverter /></LazyWrap>}</Route>
      <Route path="/finance/online-salary-calculator">{() => <LazyWrap><SalaryCalculator /></LazyWrap>}</Route>
      <Route path="/finance/online-roi-calculator">{() => <LazyWrap><RoiCalculator /></LazyWrap>}</Route>

      {/* P1 keyword tools (2026-12-12) */}
      <Route path="/conversion/number-to-words-converter">{() => <LazyWrap><NumberToWordsConverter /></LazyWrap>}</Route>
      <Route path="/construction/mulch-calculator">{() => <LazyWrap><MulchCalculator /></LazyWrap>}</Route>
      <Route path="/construction/gravel-calculator">{() => <LazyWrap><GravelCalculator /></LazyWrap>}</Route>
      <Route path="/construction/fence-post-concrete-calculator">{() => <LazyWrap><FencePostConcreteCalculator /></LazyWrap>}</Route>
      <Route path="/conversion/cubic-yards-to-tons">{() => <LazyWrap><CubicYardsToTonsConverter /></LazyWrap>}</Route>
      <Route path="/construction/soil-calculator">{() => <LazyWrap><SoilCalculator /></LazyWrap>}</Route>
      <Route path="/construction/paver-calculator">{() => <LazyWrap><PaverCalculator /></LazyWrap>}</Route>
      <Route path="/time-date/business-days-calculator">{() => <LazyWrap><BusinessDaysCalculator /></LazyWrap>}</Route>
      <Route path="/education/final-grade-calculator">{() => <LazyWrap><FinalGradeCalculator /></LazyWrap>}</Route>
      <Route path="/construction/drywall-calculator">{() => <LazyWrap><DrywallCalculator /></LazyWrap>}</Route>

      {/* P2 tools (2026-12-12) */}
      <Route path="/construction/lumber-calculator">{() => <LazyWrap><LumberCalculator /></LazyWrap>}</Route>
      <Route path="/construction/board-foot-calculator">{() => <LazyWrap><BoardFootCalculator /></LazyWrap>}</Route>
      <Route path="/construction/deck-area-calculator">{() => <LazyWrap><DeckCalculator /></LazyWrap>}</Route>
      <Route path="/construction/stair-calculator">{() => <LazyWrap><StairCalculator /></LazyWrap>}</Route>
      <Route path="/construction/tile-calculator">{() => <LazyWrap><TileCalculator /></LazyWrap>}</Route>
      <Route path="/construction/flooring-calculator">{() => <LazyWrap><FlooringCalculator /></LazyWrap>}</Route>
      <Route path="/construction/paint-calculator">{() => <LazyWrap><PaintCalculator /></LazyWrap>}</Route>
      <Route path="/construction/insulation-calculator">{() => <LazyWrap><InsulationCalculator /></LazyWrap>}</Route>
      <Route path="/construction/brick-calculator">{() => <LazyWrap><BrickCalculator /></LazyWrap>}</Route>
      <Route path="/construction/concrete-block-calculator">{() => <LazyWrap><ConcreteBlockCalculator /></LazyWrap>}</Route>
      <Route path="/construction/rebar-calculator">{() => <LazyWrap><RebarCalculator /></LazyWrap>}</Route>
      <Route path="/education/weighted-grade-calculator">{() => <LazyWrap><WeightedGradeCalculator /></LazyWrap>}</Route>
      <Route path="/education/grade-calculator">{() => <LazyWrap><GradeCalculator /></LazyWrap>}</Route>
      <Route path="/math/percent-error-calculator">{() => <LazyWrap><PercentErrorCalculator /></LazyWrap>}</Route>
      <Route path="/math/fraction-calculator">{() => <LazyWrap><FractionCalculator /></LazyWrap>}</Route>
      <Route path="/time-date/work-hours-calculator">{() => <LazyWrap><WorkHoursCalculator /></LazyWrap>}</Route>
      <Route path="/finance/markup-calculator">{() => <LazyWrap><MarkupCalculator /></LazyWrap>}</Route>
      <Route path="/finance/profit-margin-calculator">{() => <LazyWrap><ProfitMarginCalculator /></LazyWrap>}</Route>
      <Route path="/finance/break-even-calculator">{() => <LazyWrap><BreakEvenCalculator /></LazyWrap>}</Route>
      <Route path="/gaming/minecraft-circle-calculator">{() => <LazyWrap><MinecraftCircleCalculator /></LazyWrap>}</Route>
      <Route path="/gaming/minecraft-nether-portal-calculator">{() => <LazyWrap><MinecraftNetherPortalCalculator /></LazyWrap>}</Route>

      {/* Unknown routes: real NotFound (placeholders are 410 at server level) */}
      
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="us-online-tools-theme">
      <QueryClientProvider client={queryClient}>
        <HelmetProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        </HelmetProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
