import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Materials from "./pages/Materials";
import Mixtures from "./pages/Mixtures";
import Customers from "./pages/Customers";
import Sales from "./pages/Sales";
import Invoices from "./pages/Invoices";
import Expenses from "./pages/Expenses";
import AuditLogs from "./pages/AuditLogs";
import CustomerSales from "./pages/CustomerSales";
import ReportsExport from "./pages/ReportsExport";

function Router() {
  return (
    <DashboardLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/materials" component={Materials} />
        <Route path="/mixtures" component={Mixtures} />
        <Route path="/customers" component={Customers} />
        <Route path="/sales" component={Sales} />
        <Route path="/invoices" component={Invoices} />
        <Route path="/expenses" component={Expenses} />
      <Route path="/customer-sales" component={CustomerSales} />
      <Route path="/reports-export" component={ReportsExport} />
      <Route path="/audit-logs" component={AuditLogs} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </DashboardLayout>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
