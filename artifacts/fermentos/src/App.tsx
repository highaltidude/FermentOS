import { Switch, Route, Router as WouterRouter } from "wouter";
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { isSignInRequiredError } from "@/lib/signIn";
import SignIn from "@/pages/SignIn";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import Layout from "@/components/Layout";
import useUpdateChecker from "@/hooks/useUpdateChecker";
import Dashboard from "@/pages/Dashboard";
import Recipes from "@/pages/Recipes";
import RecipeDetail from "@/pages/RecipeDetail";
import NewRecipe from "@/pages/NewRecipe";
import BrewSessions from "@/pages/BrewSessions";
import BrewSessionDetail from "@/pages/BrewSessionDetail";
import NewBrewSession from "@/pages/NewBrewSession";
import ImportRecipe from "@/pages/ImportRecipe";
import BoilSession, { BoilPicker } from "@/pages/BoilSession";
import Inventory from "@/pages/Inventory";
import Equipment from "@/pages/Equipment";
import Calculators from "@/pages/Calculators";
import Settings from "@/pages/Settings";
import Flows from "@/pages/Flows";
import FlowEditor from "@/pages/FlowEditor";
import Taps from "@/pages/Taps";
import Kegerator from "@/pages/Kegerator";
import NotFound from "@/pages/not-found";

// A request that comes back "sign in required" means the session ended
// (expired, signed out elsewhere, or sign-in was just turned on): re-ask who
// we are, which swaps the app for the sign-in screen.
const onApiError = (err: unknown) => {
  if (isSignInRequiredError(err)) queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
};

const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: onApiError }),
  mutationCache: new MutationCache({ onError: onApiError }),
  defaultOptions: {
    queries: {
      retry: (failures, err) => !isSignInRequiredError(err) && failures < 1,
      staleTime: 30_000,
    },
  },
});

/**
 * The sign-in screen in place of the app while sign-in is on and this
 * browser isn't signed in. If the check itself fails (server restarting),
 * the app renders as before and its own requests surface the problem.
 */
function SignInGate({ children }: { children: React.ReactNode }) {
  const me = useGetMe({ query: { queryKey: getGetMeQueryKey(), staleTime: 60_000 } });
  if (me.isPending) return null;
  if (me.data?.signInRequired && !me.data.user) return <SignIn />;
  return <>{children}</>;
}

function UpdateChecker() {
  useUpdateChecker();
  return null;
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/recipes/new" component={NewRecipe} />
        <Route path="/recipes/import" component={ImportRecipe} />
        <Route path="/recipes/:id" component={RecipeDetail} />
        <Route path="/recipes" component={Recipes} />
        <Route path="/brew-sessions/new" component={NewBrewSession} />
        <Route path="/brew-sessions/:id/boil" component={BoilSession} />
        <Route path="/brew-sessions/:id" component={BrewSessionDetail} />
        <Route path="/brew-sessions" component={BrewSessions} />
        <Route path="/boil" component={BoilPicker} />
        <Route path="/ingredients" component={Inventory} />
        <Route path="/equipment" component={Equipment} />
        <Route path="/calculators" component={Calculators} />
        <Route path="/flows/new" component={FlowEditor} />
        <Route path="/flows/:id" component={FlowEditor} />
        <Route path="/flows" component={Flows} />
        <Route path="/taps" component={Taps} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
      <UpdateChecker />
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Switch>
          {/* Kegerator Mode is a full-screen board for a wall tablet: no app
              shell, and open without signing in (its API is too). */}
          <Route path="/kegerator" component={Kegerator} />
          <Route>
            <SignInGate>
              <Router />
            </SignInGate>
          </Route>
        </Switch>
      </WouterRouter>
      <Toaster />
      <SonnerToaster />
    </QueryClientProvider>
  );
}

export default App;
