import { useState } from "react";
import { Link, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import useAuthStore from "../store/auth";
import CatalogueView from "../features/CatalogueView";
import CustomerCart from "../features/CustomerCart";
import CustomerOrders from "../features/CustomerOrders";
import CustomerOrderDetail from "../features/CustomerOrderDetail";

export default function CustomerLayout() {
  const user = useAuthStore((s) => s.user);
  const clear = useAuthStore((s) => s.clear);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-canvas)" }}>
      <header className="px-6 py-4 flex justify-between items-center" style={{ background: "var(--brand-primary)", color: "var(--text-on-primary)" }}>
        <div>
          <h1 className="text-lg font-bold">ChopWase AI — Customer</h1>
        </div>
        <div className="flex gap-3 items-center">
          <span className="text-xs font-medium opacity-90">{user?.name}</span>
          <button onClick={() => { clear(); navigate("/login"); }} className="px-2 py-1 rounded text-xs border border-white/30">Sign out</button>
        </div>
      </header>
      <nav className="px-6 py-3 border-b" style={{ borderColor: "var(--border-subtle)" }}>
        <Link to="/customer/catalogue" className="text-sm font-semibold px-3 py-1 rounded" style={{ background: "var(--brand-primary-soft)", color: "var(--brand-primary)" }}>Catalogue</Link>
        <Link to="/customer/cart" className="ml-3 text-sm text-secondary hover:underline">Cart</Link>
        <Link to="/customer/orders" className="ml-3 text-sm text-secondary hover:underline">My Orders</Link>
        <Link to="/customer/recipe" className="ml-3 text-sm text-secondary hover:underline">Recipe Assistant</Link>
      </nav>
      <main className="p-6">
        <Routes>
          <Route path="catalogue" element={<CatalogueView />} />
          <Route path="cart" element={<CustomerCart />} />
          <Route path="orders" element={<CustomerOrders />} />
          <Route path="orders/:orderId" element={<CustomerOrderDetail />} />
          <Route path="/" element={<Navigate to="/customer/catalogue" replace />} />
        </Routes>
      </main>
    </div>
  );
}
