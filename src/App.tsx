import { lazy, Suspense } from "react";
import { Route, Routes, useLocation } from "react-router";
import { AppShell } from "./components/layout";
import Splash from "./pages/Splash";
import Home from "./pages/Home";
import Search from "./pages/Search";
import FindWizard from "./pages/FindWizard";
import SitterProfile from "./pages/SitterProfile";
import BookingNew from "./pages/BookingNew";
import BookingConfirmation from "./pages/BookingConfirmation";
import Bookings from "./pages/Bookings";
import BookingDetail from "./pages/BookingDetail";
import CareUpdate from "./pages/CareUpdate";
import { Chat, MessagesList } from "./pages/Messages";
import Profile from "./pages/Profile";
import { ProviderDashboard, ProviderRequest, ProviderSendUpdate } from "./pages/Provider";
import NotFound from "./pages/NotFound";

// Documentation pages live outside the phone frame and load on demand.
const DesignSystem = lazy(() => import("./pages/DesignSystem"));
const Process = lazy(() => import("./pages/Process"));
const Testing = lazy(() => import("./pages/Testing"));

export default function App() {
  const { pathname } = useLocation();
  if (pathname.startsWith("/design-system") || pathname.startsWith("/process") || pathname.startsWith("/testing")) {
    return (
      <Suspense fallback={<p className="p-8 text-muted">Loading…</p>}>
        <Routes>
          <Route path="/design-system" element={<DesignSystem />} />
          <Route path="/process" element={<Process />} />
          <Route path="/testing" element={<Testing />} />
        </Routes>
      </Suspense>
    );
  }
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/home" element={<Home />} />
        <Route path="/find" element={<FindWizard />} />
        <Route path="/search" element={<Search />} />
        <Route path="/sitters/:id" element={<SitterProfile />} />
        <Route path="/booking/new" element={<BookingNew />} />
        <Route path="/booking/confirmation" element={<BookingConfirmation />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/bookings/:id" element={<BookingDetail />} />
        <Route path="/bookings/:id/update" element={<CareUpdate />} />
        <Route path="/messages" element={<MessagesList />} />
        <Route path="/messages/:id" element={<Chat />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/provider" element={<ProviderDashboard />} />
        <Route path="/provider/requests/:id" element={<ProviderRequest />} />
        <Route path="/provider/requests/:id/update" element={<ProviderSendUpdate />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppShell>
  );
}
