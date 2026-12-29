import { Routes, Route } from "react-router-dom";
import CustomerLayout from "./layouts/CustomerLayout";
import KitchenLayout from "./layouts/KitchenLayout";
import AdminLayout from "./layouts/AdminLayout";
import DesignSystem from "./features/DesignSystem";

export default function App() {
  return (
    <Routes>
      <Route path="/customer/*" element={<CustomerLayout />} />
      <Route path="/kitchen/*" element={<KitchenLayout />} />
      <Route path="/admin/*" element={<AdminLayout />} />
      <Route path="/design-system" element={<DesignSystem />} />
      <Route path="/" element={<CustomerLayout />} />
    </Routes>
  );
}