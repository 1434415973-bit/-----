import { BrowserRouter, Route, Routes } from "react-router-dom";
import { WelcomePage } from "@/components/WelcomePage";
import { AuthProvider } from "@/context/AuthContext";
import { SocialProvider } from "@/context/SocialContext";
import HomePage from "@/pages/HomePage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocialProvider>
          <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/home" element={<HomePage />} />
          </Routes>
        </SocialProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
