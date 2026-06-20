"use client";

import { useEffect, useState } from "react";
import { FolderTree, Plus, Trash2, Edit2, Check, X, AlertCircle } from "lucide-react";
import { dbService } from "@/lib/services/db";
import { Category } from "@/lib/types";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form Fields for Add/Edit
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  // Form Open State
  const [showForm, setShowForm] = useState(false);

  const loadCategories = async () => {
    setIsLoading(true);
    try {
      const data = await dbService.getAllCategoriesAdmin();
      setCategories(data);
    } catch (err) {
      setError("Failed to load categories");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  // Auto generate slug from Name
  useEffect(() => {
    if (!editingId) {
      const cleanSlug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      setSlug(cleanSlug);
    }
  }, [name, editingId]);

  const handleEditClick = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || "");
    setImageUrl(cat.image_url || "");
    setSortOrder(cat.sort_order.toString());
    setIsActive(cat.is_active);
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setImageUrl("");
    setSortOrder("0");
    setIsActive(true);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !slug) return;

    setError(null);

    try {
      const payload = {
        name,
        slug,
        description: description || undefined,
        image_url: imageUrl || undefined,
        sort_order: Number(sortOrder),
        is_active: isActive,
      };

      if (editingId) {
        await dbService.updateCategory(editingId, payload);
      } else {
        await dbService.createCategory(payload);
      }

      handleCancelForm();
      loadCategories();
    } catch (err: any) {
      setError(err.message || "Failed to save category");
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category? Products linked to this category will have their category set to uncategorized.")) return;

    try {
      await dbService.deleteCategory(id);
      loadCategories();
    } catch (err) {
      console.error("Failed to delete category:", err);
    }
  };

  return (
    <div className="space-y-10 animate-fade-in pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl text-luxury-text font-light">Category Management</h1>
          <p className="text-xs text-luxury-muted">Create, sort, and manage jewelry collections and category banner designs.</p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-luxury-gold text-luxury-black hover:bg-luxury-gold-hover transition-colors font-semibold text-xs uppercase tracking-wider px-5 py-2.5 rounded shrink-0"
          >
            <Plus size={14} />
            <span>New Category</span>
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded flex gap-3">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Editor Form Overlay / Collapsible Banner */}
      {showForm && (
        <div className="bg-luxury-grey rounded-lg border border-luxury-gold/20 p-6 space-y-6">
          <div className="flex justify-between items-center border-b border-luxury-black/35 pb-2">
            <h2 className="font-serif text-lg text-luxury-gold font-light">
              {editingId ? "Edit Category" : "Create New Category"}
            </h2>
            <button onClick={handleCancelForm} className="text-luxury-muted hover:text-luxury-text">
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rings"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2.5 rounded border border-luxury-grey focus:border-luxury-gold/50 focus:outline-none"
                />
              </div>
 
              {/* Slug */}
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
                  Slug / SEO URL *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. rings"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2.5 rounded border border-luxury-grey focus:border-luxury-gold/50 focus:outline-none"
                />
              </div>

              {/* Banner Image URL */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
                  Image Cover URL
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2.5 rounded border border-luxury-grey focus:border-luxury-gold/50 focus:outline-none"
                />
              </div>

              {/* Sort Order */}
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
                  Display Sort Order
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2.5 rounded border border-luxury-grey focus:border-luxury-gold/50 focus:outline-none"
                />
              </div>

              {/* Active Toggle */}
              <div className="space-y-1.5 flex items-end">
                <label className="flex items-center gap-3 cursor-pointer py-2">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 bg-luxury-black border-luxury-grey text-luxury-gold rounded focus:ring-0 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs text-luxury-text font-semibold block">Active Category</span>
                    <span className="text-[10px] text-luxury-muted block">Visible inside the storefront category filter.</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
                Collection Description
              </label>
              <textarea
                rows={3}
                placeholder="Elegant bands, solitaires, and statement rings..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2.5 rounded border border-luxury-grey focus:border-luxury-gold/50 focus:outline-none resize-y"
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 border-t border-luxury-black/35 pt-4">
              <button
                type="button"
                onClick={handleCancelForm}
                className="py-2.5 px-5 border border-luxury-grey/80 text-luxury-muted hover:text-luxury-text text-xs tracking-wider uppercase font-semibold rounded hover:bg-luxury-grey/30 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="py-2.5 px-6 bg-luxury-gold text-luxury-black hover:bg-luxury-gold-hover text-xs tracking-wider uppercase font-bold rounded transition-all shadow-lg shadow-luxury-gold/5"
              >
                {editingId ? "Update Category" : "Create Category"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Categories Grid List */}
      {isLoading ? (
        <div className="text-center py-20 text-luxury-gold">Loading categories...</div>
      ) : categories.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className={`bg-luxury-grey rounded-lg border overflow-hidden transition-all duration-300 flex flex-col justify-between ${
                cat.is_active ? "border-luxury-grey/60 hover:border-luxury-gold/25" : "border-dashed border-red-500/10 opacity-70"
              }`}
            >
              {/* Cover Banner */}
              <div className="h-32 bg-luxury-dark relative overflow-hidden shrink-0 border-b border-luxury-black/20">
                {cat.image_url ? (
                  <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover opacity-80" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-luxury-muted text-xs">
                    No image banner
                  </div>
                )}
                {/* Active Tag */}
                <div className="absolute top-3 right-3">
                  <span
                    className={`text-[9px] uppercase tracking-wider px-2 py-0.5 rounded border font-semibold ${
                      cat.is_active
                        ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-400"
                        : "bg-red-500/5 border-red-500/20 text-red-400"
                    }`}
                  >
                    {cat.is_active ? "Active" : "Disabled"}
                  </span>
                </div>
              </div>

              {/* Info content */}
              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="flex justify-between items-baseline">
                    <h3 className="font-serif text-lg text-luxury-text">{cat.name}</h3>
                    <span className="text-[10px] text-luxury-muted">Sort order: {cat.sort_order}</span>
                  </div>
                  <p className="text-[10px] text-luxury-gold font-mono tracking-wide">{cat.slug}</p>
                  <p className="text-xs text-luxury-muted leading-relaxed font-light line-clamp-2">
                    {cat.description || "No description provided."}
                  </p>
                </div>

                {/* Operations */}
                <div className="flex justify-end gap-2 border-t border-luxury-black/15 pt-3">
                  <button
                    onClick={() => handleEditClick(cat)}
                    className="p-1.5 rounded text-luxury-muted hover:text-luxury-gold border border-transparent hover:border-luxury-gold/20 hover:bg-luxury-gold/5 transition-all text-xs flex items-center gap-1 font-semibold"
                  >
                    <Edit2 size={13} />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="p-1.5 rounded text-luxury-muted hover:text-red-400 border border-transparent hover:border-red-500/20 hover:bg-red-500/5 transition-all text-xs flex items-center gap-1"
                  >
                    <Trash2 size={13} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-luxury-grey border border-dashed border-luxury-grey/80 rounded-lg space-y-4">
          <FolderTree size={32} className="mx-auto text-luxury-muted" />
          <p className="text-xs text-luxury-muted">No categories created yet.</p>
        </div>
      )}
    </div>
  );
}
