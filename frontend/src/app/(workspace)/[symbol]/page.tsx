import { getDailyBars, getQuotes } from "@/features/market/api";
import { EmptySymbol } from "@/features/market/components/empty-symbol";
import { MarketDashboard } from "@/features/market/components/market-dashboard";
import { BENCHMARKS } from "@/features/market/types";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ symbol: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: (await params).symbol.toUpperCase() };
}

export default async function SymbolPage({ params }: Props) {
  const symbol = (await params).symbol.toUpperCase();
  const quotes = await getQuotes();
  const quote = quotes.find((q) => q.symbol === symbol);
  if (!quote) return <EmptySymbol symbol={symbol.slice(0, 10)} />;

  const names = BENCHMARKS.filter((name) => name !== symbol && quotes.some((q) => q.symbol === name));
  const [bars, ...others] = await Promise.all([symbol, ...names].map(getDailyBars));
  if (!bars.length) return <EmptySymbol symbol={symbol} />;
  const benchmarks = names.map((name, i) => ({ name, bars: others[i].map(({ time, close }) => ({ time, close })) }));

  return <MarketDashboard key={symbol} quote={quote} target={{ name: symbol, bars }} benchmarks={benchmarks} />;
}
