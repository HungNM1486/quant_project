import { getDailyBars, getQuotes } from "@/features/market/api";
import { EmptySymbol } from "@/features/market/components/empty-symbol";
import { MarketDashboard } from "@/features/market/components/market-dashboard";
import { INDEX_SYMBOLS } from "@/features/market/types";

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

  const names = [symbol, ...INDEX_SYMBOLS.filter((name) => name !== symbol && quotes.some((q) => q.symbol === name))];
  const [target, ...benchmarks] = await Promise.all(
    names.map(async (name) => ({ name, bars: await getDailyBars(name) })),
  );

  return <MarketDashboard key={symbol} quote={quote} target={target} benchmarks={benchmarks} />;
}
