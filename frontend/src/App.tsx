import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/layout";
import { ThemeProvider } from "./context/theme";
import { AlertsPage } from "./pages/alerts-page";
import { DevicesPage } from "./pages/devices-page";
import { OverviewPage } from "./pages/overview-page";
import { RegisterDevicePage } from "./pages/register-device-page";

export default function App() {
  return (
    <ThemeProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/devices" element={<DevicesPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/register" element={<RegisterDevicePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </ThemeProvider>
  );
}
