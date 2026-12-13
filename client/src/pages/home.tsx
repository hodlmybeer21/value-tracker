import { useState } from "react";
import { Link } from "wouter";
import { ITEMS, ItemData } from "@/data/items";
import { CostChart } from "@/components/cost-chart";
import { BitcoinChart } from "@/components/bitcoin-chart";
import { PriceTable } from "@/components/price-table";
import { DataSources } from "@/components/data-sources";
import { latestPoint } from "@/lib/era";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import background from "@assets/generated_images/subtle_dark_financial_data_visualization_abstract_background.png";
import { QRCodeSVG } from "qrcode.react";

import { Bitcoin, Copy, Check, Baby, Sparkles, LineChart } from "lucide-react";
import { Button } from "@/components/ui/button";

type ViewMode = "single" | "insights";

const BITCOIN_ADDRESS = "bc1qakn7jw6wjuhr3t5mpgjaw5ppnsp7gwt4534php";

export default function Home() {
  const [items] = useState<ItemData[]>(ITEMS);
  const [selectedItemId, setSelectedItemId] = useState<string>(ITEMS[0].id);
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState<ViewMode>(() => {
    // Honor ?mode=insights for direct deep links / shared URLs
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("mode") === "insights") return "insights";
    }
    return "single";
  });

  const selectedItem = items.find((i) => i.id === selectedItemId) || items[0];
  // Years from the 1985-born, became-a-parent-at-30 example (2015) to the
  // latest year in the data, not the browser clock.
  const ctaYears = latestPoint(selectedItem).year - (1985 + 30);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(BITCOIN_ADDRESS);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleModeChange = (next: ViewMode) => {
    if (next === "insights") {
      // Preserve the user's currently selected item — feels personal, not random
      window.location.href = `/advanced-insights?item=${encodeURIComponent(selectedItemId)}`;
      return;
    }
    setMode(next);
  };

  return (
    <div className="min-h-screen w-full bg-background text-foreground relative overflow-hidden font-sans selection:bg-primary/20">
      {/* Background with overlay */}
      <div 
        className="fixed inset-0 z-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: `url(${background})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      
      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-12 max-w-5xl">
        
        {/* Donation Button */}
        <div className="absolute top-4 right-4 md:top-8 md:right-8">
          <Dialog>
            <DialogTrigger asChild>
              <Button 
                variant="outline" 
                className="gap-2 bg-card/80 backdrop-blur-sm border-orange-500/30 hover:bg-orange-500/10 hover:border-orange-500 hover:text-orange-500 transition-all"
              >
                <Bitcoin className="w-4 h-4 text-orange-500" />
                <span className="hidden sm:inline">Support Value Tracker</span>
                <span className="sm:hidden">Support</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md bg-slate-900 border-slate-700">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-orange-500">
                  <Bitcoin className="w-5 h-5" />
                  Support Value Tracker
                </DialogTitle>
              </DialogHeader>
              <div className="flex flex-col items-center space-y-6 py-4">
                <div className="bg-white p-4 rounded-lg">
                  <QRCodeSVG 
                    value={`bitcoin:${BITCOIN_ADDRESS}`}
                    size={200}
                    level="H"
                    includeMargin={true}
                  />
                </div>
                <div className="w-full space-y-2">
                  <p className="text-sm text-slate-300 text-center">
                    Scan the QR code or copy the address below
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 bg-slate-800 px-3 py-2 rounded text-xs break-all font-mono text-slate-200">
                      {BITCOIN_ADDRESS}
                    </code>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={copyToClipboard}
                      className="shrink-0 border-slate-600 hover:bg-slate-800"
                      data-testid="button-copy-address"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4 text-slate-300" />
                      )}
                    </Button>
                  </div>
                  {copied && (
                    <p className="text-xs text-green-500 text-center">Address copied!</p>
                  )}
                </div>
                <p className="text-xs text-slate-400 text-center">
                  Thank you for supporting this project!
                </p>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Header */}
        <header className="mt-16 mb-12 text-center space-y-4 md:mt-0">
          <div className="inline-block px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-mono tracking-wider mb-2">
            <a href="/">← Salary calculator</a>
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-bold tracking-tight bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            The Real Cost of Living
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
            October 2026 archive · Dollars, gold, Bitcoin and the S&amp;P 500. Rent ends in 2024; other dates vary by item.
          </p>
        </header>

        {/* New: generations page */}
        <div className="mb-6 flex justify-center">
          <Link href="/generations">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-sm hover:bg-blue-500/20 transition-colors cursor-pointer" data-testid="nav-generations">
              <Baby className="w-4 h-4" /> New: What did the year your kid was born really cost? →
            </span>
          </Link>
        </div>

        {/* View Mode Switcher */}
        <div className="mb-10 flex justify-center">
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-card/60 backdrop-blur-sm border border-border shadow-sm">
            <button
              onClick={() => handleModeChange("single")}
              className={`px-4 sm:px-6 py-2.5 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
                mode === "single"
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="mode-single"
              aria-pressed={mode === "single"}
            >
              <LineChart className="w-4 h-4" />
              <span className="hidden sm:inline">Track a Single Item</span>
              <span className="sm:hidden">Single Item</span>
            </button>
            <button
              onClick={() => handleModeChange("insights")}
              className={`px-4 sm:px-6 py-2.5 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
                mode === "insights"
                  ? "bg-blue-500 text-white shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="mode-insights"
              aria-pressed={mode === "insights"}
            >
              <Sparkles className="w-4 h-4" />
              <span className="hidden sm:inline">My Era vs. Now</span>
              <span className="sm:hidden">My Era</span>
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-full bg-blue-500/20 border border-blue-300/30 text-[10px] font-mono tracking-wider uppercase">
                Hot
              </span>
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="mb-8 flex justify-center">
          <div className="w-full max-w-md">
            <label className="text-xs font-mono text-muted-foreground mb-2 block uppercase tracking-widest text-center">
              Select Item to Compare
            </label>
            <Select value={selectedItemId} onValueChange={setSelectedItemId}>
              <SelectTrigger className="h-12 bg-card border-border text-lg shadow-sm">
                <SelectValue placeholder="Select an item" />
              </SelectTrigger>
              <SelectContent className="bg-white border-border shadow-xl z-[9999] opacity-100 max-h-[300px]">
                {items.map((item) => (
                  <SelectItem key={item.id} value={item.id} className="text-base py-3 cursor-pointer text-slate-900 focus:bg-slate-100 focus:text-slate-900 data-[state=checked]:font-semibold data-[state=checked]:text-slate-900">
                    <span className="mr-2">{item.emoji}</span> {item.name}
                    {item.status === "estimate" && <span className="ml-1 text-xs text-amber-600">(estimate)</span>}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Chart Card */}
        <Card className="border-border bg-card/40 backdrop-blur-md shadow-2xl mb-12 overflow-hidden">
          <CardContent className="p-6 md:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold flex items-center gap-2 flex-wrap">
                  <span className="text-3xl">{selectedItem.emoji}</span>
                  {selectedItem.name}
                  {selectedItem.status === "estimate" && (
                    <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-400">
                      Estimate · unverified
                    </span>
                  )}
                </h2>
                <p className="text-muted-foreground text-sm mt-1">
                  {selectedItem.description}
                </p>
              </div>
              <div className="hidden md:block text-right">
                <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-1">Base Year</div>
                <div className="font-mono font-bold text-xl">
                  {selectedItem.data.find((d) => d.itemPriceUSD !== null)?.label}–{latestPoint(selectedItem).label}
                </div>
              </div>
            </div>
            
            <CostChart item={selectedItem} />
            
            <div className="mt-6 text-center text-sm text-muted-foreground font-mono">
              <span className="inline-block w-3 h-3 rounded-full bg-primary mr-2 align-middle"></span>Rising line = More expensive (Purchasing Power Lost)
              <span className="mx-4 text-border">|</span>
              <span className="inline-block w-3 h-3 rounded-full bg-chart-3 mr-2 align-middle"></span>Falling line = Cheaper (Purchasing Power Gained)
            </div>
            <div className="mt-6 border-t border-border/50 pt-4">
              <DataSources item={selectedItem} />
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <PriceTable item={selectedItem} />

        {/* Bitcoin Zoom Chart */}
        <Card className="border-border bg-card/40 backdrop-blur-md shadow-2xl mb-12 overflow-hidden border-t-4 border-t-[hsl(24,95%,53%)]">
           <CardContent className="p-6 md:p-8">
            <div className="mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-2 text-[hsl(24,95%,53%)]">
                  <span className="text-3xl">₿</span>
                  Bitcoin Deflationary View
                </h2>
                <p className="text-muted-foreground text-sm mt-1">
                  A focused look at the cost in Bitcoin (logarithmic scale), from 2010, the first year Bitcoin had a market price.
                </p>
            </div>
            <BitcoinChart item={selectedItem} />
           </CardContent>
        </Card>

        {/* Explanation Section */}
        <div className="grid md:grid-cols-3 gap-8 mb-20">
          <Card className="bg-card/20 border-border/50">
            <CardContent className="pt-6">
              <h3 className="text-primary font-bold mb-2 flex items-center gap-2">
                <span className="text-lg">💵</span> US Dollar
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                The chart shows the nominal price in USD. A rising green line indicates inflation—it takes more dollars to buy the same {selectedItem.unit.toLowerCase()} over time.
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-card/20 border-border/50">
            <CardContent className="pt-6">
              <h3 className="text-chart-2 font-bold mb-2 flex items-center gap-2">
                <span className="text-lg">🪙</span> Gold
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Gold has historically been a store of value. If the gold line is flat or falling, it means gold has preserved or increased its purchasing power relative to this item.
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-card/20 border-border/50">
            <CardContent className="pt-6">
              <h3 className="text-chart-3 font-bold mb-2 flex items-center gap-2">
                <span className="text-lg">₿</span> Bitcoin
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Bitcoin is a digital store of value. A rapidly falling orange line demonstrates Bitcoin's deflationary nature—it takes significantly less BTC to buy the same item today than in the past.
              </p>
            </CardContent>
          </Card>
        </div>
        
        <div className="mb-20">
          <Link href={`/advanced-insights?item=${encodeURIComponent(selectedItemId)}`}>
            <Card className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/30 hover:border-blue-500/60 transition-all hover:-translate-y-0.5 cursor-pointer w-full">
              <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-4">
                <div className="shrink-0 h-12 w-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <Sparkles className="h-6 w-6 text-blue-400" />
                </div>
                <div className="flex-1 text-left">
                  <div className="inline-block px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono tracking-wider mb-2">
                    YOUR GENERATION · {selectedItem.emoji} {selectedItem.name}
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold mb-2">See what {ctaYears} years of inflation cost your family</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Most people land here, pick an item, and never realize the <em>real</em> story is in the years you've lived through.
                    Enter your birth year and the year you started a family — we'll compare a {selectedItem.name.toLowerCase()} then vs. now, in USD, Gold, and Bitcoin.
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 text-blue-400 font-medium text-sm">
                    Bridge the Generation Gap →
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
        
        {/* Footer */}
        <footer className="text-center border-t border-border pt-8">
          <p className="text-muted-foreground text-sm mb-2">
            Data sources: BLS &amp; Census via FRED (St. Louis Fed), Census ACS, College Board, The Economist, USPS, World Bank (gold), StatMuse (Bitcoin), Yahoo Finance (S&amp;P 500).
            Items marked “estimate” are unverified.
          </p>
          <p className="text-muted-foreground/60 text-xs mb-4">
            *Data is for educational purposes only. Past performance does not guarantee future results.
          </p>
          <p className="text-muted-foreground/60 text-xs">
            Part of <a href="https://goodbotai.tech" className="text-primary hover:underline">GoodBotAI</a> — Tyler + AI, documenting what human + AI can ship.
          </p>
        </footer>

      </div>
    </div>
  );
}