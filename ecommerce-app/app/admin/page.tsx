"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import axios from "axios";
import { IOrder } from "@/types";

interface Stats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  recentOrders: IOrder[];
}

const STATUS_COLORS = {
  Pending: "bg-yellow-100 text-yellow-700",
  Shipped: "bg-blue-100 text-blue-700",
  Delivered: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await axios.get("/api/admin/stats");
        setStats(data.data);
      } catch {
        // handle error
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = stats
    ? [
        { label: "Total Revenue", value: `$${stats.totalRevenue.toFixed(2)}`, icon: "💰", color: "bg-green-50 text-green-700", change: "+12%" },
        { label: "Total Orders", value: stats.totalOrders, icon: "🛍️", color: "bg-blue-50 text-blue-700", change: "+8%" },
        { label: "Total Products", value: stats.totalProducts, icon: "📦", color: "bg-purple-50 text-purple-700", change: "+3%" },
        { label: "Total Customers", value: stats.totalUsers, icon: "👥", color: "bg-orange-50 text-orange-700", change: "+15%" },
      ]
    : [];

  if (isLoading) {
    return (
      <div>
        <div className="mb-8">
          <div className="h-8 w-48 skeleton rounded mb-2" />
          <div className="h-4 w-64 skeleton rounded" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 h-32 skeleton" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">
          Welcome back! Here&apos;s what&apos;s happening with your store.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-2xl p-6 border border-gray-100">
            <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl text-2xl mb-4 ${card.color}`}>
              {card.icon}
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-sm text-gray-500 mt-1">{card.label}</p>
            <p className="text-xs text-green-600 font-medium mt-1">{card.change} this month</p>
          </div>
        ))}
      </div>

      {/* Pending Orders Alert */}
      {stats && stats.pendingOrders > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-semibold text-amber-800">
                {stats.pendingOrders} pending order{stats.pendingOrders > 1 ? "s" : ""} need attention
              </p>
              <p className="text-sm text-amber-600">Review and update order statuses</p>
            </div>
          </div>
          <Link
            href="/admin/orders"
            className="bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-amber-700 transition-colors"
          >
            View Orders
          </Link>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[
          { href: "/admin/products/new", label: "Add New Product", icon: "➕", desc: "Add a product to your store" },
          { href: "/admin/orders", label: "Manage Orders", icon: "📋", desc: "View and update order status" },
          { href: "/admin/users", label: "View Customers", icon: "👥", desc: "Browse registered users" },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="bg-white rounded-2xl border border-gray-100 p-5 hover:border-indigo-200 hover:shadow-sm transition-all group"
          >
            <div className="text-3xl mb-3">{action.icon}</div>
            <p className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
              {action.label}
            </p>
            <p className="text-sm text-gray-500 mt-1">{action.desc}</p>
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      {stats && stats.recentOrders.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <h2 className="font-bold text-gray-900">Recent Orders</h2>
            <Link href="/admin/orders" className="text-sm text-indigo-600 hover:underline">
              View all →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Order ID</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Customer</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Total</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Status</th>
                  <th className="text-left text-xs font-semibold text-gray-500 px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {stats.recentOrders.map((order) => {
                  const customer = order.userId as { name: string; email: string };
                  return (
                    <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-mono text-sm text-gray-900">
                        #{order._id.slice(-8).toUpperCase()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {typeof customer === "object" ? customer.name : "N/A"}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        ${order.totalPrice.toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[order.status]}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
