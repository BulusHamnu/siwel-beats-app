import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/home";
import Auth from "./pages/auth";
import { Toaster } from "react-hot-toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AudioPlayerProvider from "./components/audioPlayerProvider";
import LicenseModal from "./components/licenseModal";
import LicenseModalProvider from "./components/licenseModalProvider";
import AuthContextProvider from "./components/authProvider";
import NotFound from "./pages/notFound";
import Cart from "./pages/cart";
import UserRoutesGuard from "./components/userRoutesGuard";
import ScrollToTop from "./components/scrollToTop";
import OauthCallback from "./pages/callback";
import Tracks from "./pages/tracks";
import TrackDetails from "./pages/track";
import Profile from "./pages/profile";
import Favourites from "./pages/favourites";
import Purchases from "./pages/purchases";
import UserProfile from "./pages/userProfile";

const queryClient = new QueryClient();

function App() {
  return (
    <div className="container flex flex-col">
      <Toaster
        toastOptions={{
          className: "",
          style: {
            background: "#04254D",
            color: "#FFFFFF",
            border: "1px solid #FFFFFF",
          },
        }}
      />

      <QueryClientProvider client={queryClient}>
        <AudioPlayerProvider>
          <BrowserRouter>
            <ScrollToTop />
            <AuthContextProvider>
              <LicenseModalProvider>
                <LicenseModal />
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Home />} />

                  <Route path="/auth" element={<Auth />} />
                  <Route path="/auth/:slug" element={<Auth />} />
                  <Route path="/oauth/callback" element={<OauthCallback />} />

                  <Route path="/tracks" element={<Tracks />} />
                  <Route path="/tracks/:slug" element={<TrackDetails />} />
                  <Route path="/cart" element={<Cart />} />

                  <Route path="/users/:slug" element={<UserProfile />} />

                  {/* User Routes */}
                  <Route element={<UserRoutesGuard />}>
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/favourites" element={<Favourites />} />
                    <Route path="/purchases" element={<Purchases />} />
                  </Route>

                  {/* Not found page */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </LicenseModalProvider>
            </AuthContextProvider>
          </BrowserRouter>
        </AudioPlayerProvider>
      </QueryClientProvider>
    </div>
  );
}

export default App;
