"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Edit2, Trash2, Search, Sparkles, AlertCircle, Eye, EyeOff } from "lucide-react";
import { dbService } from "@/lib/services/db";
import { Product } from "@/lib/types";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      const data = await dbService.getProducts({ onlyPublished: false });
      setProducts(data);
    } catch (err) {
      setError("Failed to load products list");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleTogglePublish = async (product: Product) => {
    try {
      await dbService.updateProduct(
        product.id,
        { is_published: !product.is_published },
        product.variants || [],
        product.images || []
      );
      // Reload lists
      loadProducts();
    } catch (err) {
      console.error("Failed to toggle publish status:", err);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to delete this jewelry piece? This action is permanent.")) return;

    try {
      await dbService.deleteProduct(id);
      loadProducts();
    } catch (err) {
      console.error("Failed to delete product:", err);
    }
  };

  const filteredProducts = products.filter((prod) =>
    prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    prod.material?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    prod.category?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl text-luxury-text font-light">Jewelry Management</h1>
          <p className="text-xs text-luxury-muted">Manage your jewelry products, prices, variants, and stock status.</p>
        </div>
        <Link
          href="/admin/products/new"
          className="flex items-center gap-2 bg-luxury-gold text-luxury-black hover:bg-luxury-gold-hover transition-colors font-semibold text-xs uppercase tracking-wider px-5 py-2.5 rounded shrink-0"
        >
          <Plus size={14} />
          <span>Add Jewelry</span>
        </Link>
      </div>

      {/* Control / Search bar */}
      <div className="flex bg-luxury-dark/40 p-4 border luxury-border rounded-md justify-between items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-muted" />
          <input
            type="text"
            placeholder="Search by name, material, category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-luxury-grey text-xs text-luxury-text pl-10 pr-4 py-2 rounded border border-luxury-grey/80 focus:border-luxury-gold/50 focus:outline-none transition-colors"
          />
        </div>
        <div className="text-[10px] text-luxury-muted uppercase tracking-wider font-semibold">
          {filteredProducts.length} Products found
        </div>
      </div>

      {/* Main product list */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded flex gap-3">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-20 text-luxury-gold">Loading products...</div>
      ) : filteredProducts.length > 0 ? (
        <div className="w-full overflow-x-auto bg-luxury-grey rounded-lg border border-luxury-grey/60">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-luxury-black/35 text-[11px] uppercase tracking-wider text-luxury-muted font-bold bg-luxury-dark/30">
                <th className="p-4 font-semibold w-16">Image</th>
                <th className="p-4 font-semibold">Name</th>
                <th className="p-4 font-semibold">Category</th>
                <th className="p-4 font-semibold">Material</th>
                <th className="p-4 font-semibold">Base Price</th>
                <th className="p-4 font-semibold">Variants</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((prod) => {
                const primaryImg = prod.images?.find((img) => img.is_primary)?.url || prod.images?.[0]?.url;
                return (
                  <tr
                    key={prod.id}
                    className="border-b border-luxury-black/15 text-xs text-luxury-text hover:bg-luxury-black/10 transition-colors align-middle"
                  >
                    {/* Thumbnail */}
                    <td className="p-4">
                      <div className="w-10 h-10 rounded overflow-hidden bg-luxury-dark border border-luxury-grey/80 shrink-0">
                        {primaryImg ? (
                          <img src={primaryImg} alt={prod.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] text-luxury-muted">
                            No Img
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Name & Slug */}
                    <td className="p-4 font-medium">
                      <div>
                        <div className="text-sm font-semibold">{prod.name}</div>
                        <div className="text-[10px] text-luxury-muted truncate max-w-[150px]">{prod.slug}</div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="p-4 text-luxury-muted font-medium">{prod.category?.name || "—"}</td>

                    {/* Material */}
                    <td className="p-4 text-luxury-muted">{prod.material || "—"}</td>

                    {/* Base Price */}
                    <td className="p-4 font-semibold text-luxury-gold">
                      ₹{Number(prod.price).toLocaleString("en-IN")}
                    </td>

                    {/* Variants info */}
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {prod.variants && prod.variants.length > 0 ? (
                          prod.variants.map((v) => (
                            <span
                              key={v.id}
                              className={`text-[9px] px-1.5 py-0.5 rounded border ${
                                v.is_available
                                  ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-400"
                                  : "bg-red-500/5 border-red-500/10 text-red-400 line-through"
                              }`}
                            >
                              {v.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-luxury-muted text-[10px]">No variants</span>
                        )}
                      </div>
                    </td>

                    {/* Publish toggle status */}
                    <td className="p-4">
                      <button
                        onClick={() => handleTogglePublish(prod)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-semibold border ${
                          prod.is_published
                            ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-400"
                            : "bg-luxury-black/40 border-luxury-grey text-luxury-muted"
                        }`}
                      >
                        {prod.is_published ? (
                          <>
                            <Eye size={12} />
                            <span>Published</span>
                          </>
                        ) : (
                          <>
                            <EyeOff size={12} />
                            <span>Draft</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Action buttons */}
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/products/${prod.id}`}
                          className="p-1.5 rounded hover:bg-luxury-gold/10 hover:text-luxury-gold border border-transparent hover:border-luxury-gold/25 transition-all text-luxury-muted"
                        >
                          <Edit2 size={14} />
                        </Link>
                        <button
                          onClick={() => handleDeleteProduct(prod.id)}
                          className="p-1.5 rounded hover:bg-red-500/10 hover:text-red-400 border border-transparent hover:border-red-500/25 transition-all text-luxury-muted"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-20 bg-luxury-grey border border-dashed border-luxury-grey/80 rounded-lg space-y-4">
          <AlertCircle size={32} className="mx-auto text-luxury-muted" />
          <p className="text-xs text-luxury-muted">No jewelry items found.</p>
          <Link
            href="/admin/products/new"
            className="inline-block bg-luxury-gold/10 text-luxury-gold hover:bg-luxury-gold hover:text-luxury-black border border-luxury-gold/25 transition-all font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded"
          >
            Create Your First Product
          </Link>
        </div>
      )}
    </div>
  );
}
