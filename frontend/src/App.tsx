import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/layout";
import { DevicesPage } from "./pages/devices-page";
import { OverviewPage } from "./pages/overview-page";
import { RegisterDevicePage } from "./pages/register-device-page";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<OverviewPage />} />
        <Route path="/devices" element={<DevicesPage />} />
        <Route path="/register" element={<RegisterDevicePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
