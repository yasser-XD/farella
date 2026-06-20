"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Mail,
  AlertCircle,
  Gem,
  Plus,
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
} from "lucide-react";
import { dbService } from "@/lib/services/db";
import { Product, Enquiry } from "@/lib/types";

export default function DashboardPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const enqs = await dbService.getEnquiries();
        const prods = await dbService.getProducts({ onlyPublished: false });
        setEnquiries(enqs);
        setProducts(prods);
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Compute stats
  const totalEnquiries = enquiries.length;
  const estimatedRevenue = enquiries.reduce((sum, enq) => sum + Number(enq.estimated_total), 0);
  const totalProducts = products.length;

  // Compute unavailable variants (low-stock warning equivalents)
  const outOfStockVariantsCount = products.reduce((count, prod) => {
    const unavailableVariants = prod.variants?.filter((v) => !v.is_available) || [];
    return count + unavailableVariants.length;
  }, 0);

  const recentEnquiries = enquiries.slice(0, 5);

  if (isLoading) {
    return (
      <div className="text-center py-20 text-luxury-gold">
        Loading data...
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl text-luxury-text font-light">Overview</h1>
          <p className="text-xs text-luxury-muted">Welcome to your Maison Farella administrative command center.</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/products/new"
            className="flex items-center gap-2 bg-luxury-gold text-luxury-black hover:bg-luxury-gold-hover transition-colors font-semibold text-xs uppercase tracking-wider px-5 py-2.5 rounded"
          >
            <Plus size={14} />
            <span>New Product</span>
          </Link>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Enquiries Card */}
        <div className="p-6 bg-luxury-grey rounded-lg border border-luxury-grey/60 space-y-4">
          <div className="flex justify-between items-center text-luxury-muted">
            <span className="text-xs uppercase tracking-wider font-semibold">Enquiries (WhatsApp)</span>
            <div className="w-8 h-8 rounded-full bg-luxury-gold/5 flex items-center justify-center text-luxury-gold">
              <Mail size={16} />
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-semibold text-luxury-text">{totalEnquiries}</h2>
            <p className="text-[10px] text-luxury-muted mt-1">Total orders logged in database</p>
          </div>
        </div>

        {/* Estimated Value Card */}
        <div className="p-6 bg-luxury-grey rounded-lg border border-luxury-grey/60 space-y-4">
          <div className="flex justify-between items-center text-luxury-muted">
            <span className="text-xs uppercase tracking-wider font-semibold">Estimated Value</span>
            <div className="w-8 h-8 rounded-full bg-emerald-500/5 flex items-center justify-center text-emerald-500">
              <TrendingUp size={16} />
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-semibold text-luxury-text">
              ₹{estimatedRevenue.toLocaleString("en-IN")}
            </h2>
            <p className="text-[10px] text-luxury-muted mt-1">Aggregate value of enquiries</p>
          </div>
        </div>

        {/* Total Products Card */}
        <div className="p-6 bg-luxury-grey rounded-lg border border-luxury-grey/60 space-y-4">
          <div className="flex justify-between items-center text-luxury-muted">
            <span className="text-xs uppercase tracking-wider font-semibold">Active Products</span>
            <div className="w-8 h-8 rounded-full bg-purple-500/5 flex items-center justify-center text-purple-400">
              <Gem size={16} />
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-semibold text-luxury-text">{totalProducts}</h2>
            <p className="text-[10px] text-luxury-muted mt-1">Total items in active catalogue</p>
          </div>
        </div>

        {/* Low Stock Card */}
        <div className="p-6 bg-luxury-grey rounded-lg border border-luxury-grey/60 space-y-4">
          <div className="flex justify-between items-center text-luxury-muted">
            <span className="text-xs uppercase tracking-wider font-semibold">Out of Stock</span>
            <div className="w-8 h-8 rounded-full bg-red-500/5 flex items-center justify-center text-red-400">
              <AlertCircle size={16} />
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-semibold text-luxury-text">{outOfStockVariantsCount}</h2>
            <p className="text-[10px] text-luxury-muted mt-1">Variants marked out of stock</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Enquiries & Stock Alert lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Enquiries */}
        <div className="lg:col-span-2 bg-luxury-grey rounded-lg border border-luxury-grey/60 p-6 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-serif text-lg text-luxury-text font-light flex items-center gap-2">
                <Clock size={16} className="text-luxury-gold" />
                <span>Recent Enquiries</span>
              </h3>
              <Link href="/admin/enquiries" className="text-xs text-luxury-gold hover:underline flex items-center gap-1">
                <span>View All</span>
                <ArrowRight size={12} />
              </Link>
            </div>
            <div className="w-full overflow-x-auto">
              {recentEnquiries.length > 0 ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-luxury-black/35 text-[11px] uppercase tracking-wider text-luxury-muted font-bold">
                      <th className="pb-3 font-semibold">Client</th>
                      <th className="pb-3 font-semibold">Phone</th>
                      <th className="pb-3 font-semibold">City</th>
                      <th className="pb-3 font-semibold text-right">Amount</th>
                      <th className="pb-3 font-semibold text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentEnquiries.map((enq) => (
                      <tr key={enq.id} className="border-b border-luxury-black/15 text-xs text-luxury-text hover:bg-luxury-black/10 transition-colors">
                        <td className="py-3.5 font-medium">{enq.customer_name}</td>
                        <td className="py-3.5 text-luxury-muted">{enq.customer_phone}</td>
                        <td className="py-3.5 text-luxury-muted">{enq.customer_city || "—"}</td>
                        <td className="py-3.5 text-right font-semibold text-luxury-gold">
                          ₹{Number(enq.estimated_total).toLocaleString("en-IN")}
                        </td>
                        <td className="py-3.5 text-right text-luxury-muted">
                          {new Date(enq.created_at).toLocaleDateString("en-US", {
                            day: "numeric",
                            month: "short",
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-center py-10 text-xs text-luxury-muted">No orders or enquiries received yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Links & Warnings */}
        <div className="space-y-8">
          {/* Quick Actions */}
          <div className="bg-luxury-grey rounded-lg border border-luxury-grey/60 p-6 space-y-4">
            <h3 className="font-serif text-lg text-luxury-text font-light flex items-center gap-2">
              <Sparkles size={16} className="text-luxury-gold" />
              <span>Quick Actions</span>
            </h3>
            <div className="grid grid-cols-1 gap-2.5 pt-2">
              <Link
                href="/admin/products/new"
                className="w-full py-2.5 px-4 text-center border border-luxury-gold/20 hover:border-luxury-gold/50 bg-luxury-gold/5 text-luxury-gold hover:bg-luxury-gold/10 transition-all text-xs tracking-wider uppercase font-semibold rounded"
              >
                Add Jewelry
              </Link>
              <Link
                href="/admin/categories"
                className="w-full py-2.5 px-4 text-center border border-luxury-grey/80 hover:border-luxury-gold/20 bg-luxury-black/30 text-luxury-muted hover:text-luxury-text transition-all text-xs tracking-wider uppercase font-semibold rounded"
              >
                Manage Categories
              </Link>
              <Link
                href="/"
                target="_blank"
                className="w-full py-2.5 px-4 text-center border border-luxury-grey/80 hover:border-luxury-gold/20 bg-luxury-black/30 text-luxury-muted hover:text-luxury-text transition-all text-xs tracking-wider uppercase font-semibold rounded"
              >
                Visit Storefront
              </Link>
            </div>
          </div>

          {/* Out of stock notifications */}
          <div className="bg-luxury-grey rounded-lg border border-luxury-grey/60 p-6 space-y-4">
            <h3 className="font-serif text-lg text-luxury-text font-light flex items-center gap-2">
              <AlertCircle size={16} className="text-red-400" />
              <span>Low-Stock Alerts</span>
            </h3>
            <div className="space-y-3 pt-2 overflow-y-auto max-h-48 pr-1">
              {products.filter((p) => p.variants?.some((v) => !v.is_available)).length > 0 ? (
                products
                  .filter((p) => p.variants?.some((v) => !v.is_available))
                  .map((p) => (
                    <div key={p.id} className="flex justify-between items-center border-b border-luxury-black/15 pb-2 text-xs">
                      <div>
                        <Link href={`/admin/products`} className="text-luxury-text hover:text-luxury-gold font-medium">
                          {p.name}
                        </Link>
                        <p className="text-[10px] text-luxury-muted">
                          {p.variants?.filter((v) => !v.is_available).map((v) => v.name).join(", ")}
                        </p>
                      </div>
                      <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded border border-red-500/20 bg-red-500/5 text-red-400 font-semibold shrink-0">
                        Sold Out
                      </span>
                    </div>
                  ))
              ) : (
                <p className="text-xs text-luxury-muted py-2">All variants are currently available and active.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
