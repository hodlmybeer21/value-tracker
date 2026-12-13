import Lifetime from "@/pages/lifetime";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import AdvancedInsights from "@/pages/advanced-insights";
import Generations from "@/pages/generations";

function Router() {
  return (
    <Switch>
      <Route path="/" component={new URLSearchParams(location.search).has("mode") ? Home : Lifetime} />
      <Route path="/explore" component={Home} />
      <Route path="/advanced-insights" component={AdvancedInsights} />
      <Route path="/generations" component={Generations} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;