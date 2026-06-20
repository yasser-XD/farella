"use client";

import { useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { Search, SlidersHorizontal, ArrowUpDown, X } from "lucide-react";
import { dbService } from "@/lib/services/db";
import { Product, Category } from "@/lib/types";
import ProductCard from "@/components/storefront/ProductCard";

function CatalogueContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";

  // Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState("newest");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const prods = await dbService.getProducts({ onlyPublished: true });
        const cats = await dbService.getCategories();
        setProducts(prods);
        setCategories(cats);
      } catch (err) {
        console.error("Failed to load products:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Sync with search params (e.g. from homepage category clicks)
  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) {
      setSelectedCategory(cat);
    }
  }, [searchParams]);

  // Filter & Sort Logic
  const filteredProducts = products.filter((product) => {
    // Search query filter
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.short_desc?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.tags?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    // Category filter
    const matchesCategory =
      selectedCategory === "all" || product.category?.slug === selectedCategory;

    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    if (sortBy === "price-asc") return a.price - b.price;
    if (sortBy === "price-desc") return b.price - a.price;
    // Default/Newest: sort by ID reverse
    return b.id.localeCompare(a.id);
  });

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSortBy("newest");
  };

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 animate-fade-in space-y-8">
      {/* Title */}
      <div className="space-y-2">
        <h1 className="font-serif text-3xl md:text-4xl text-luxury-text font-light">The Jewelry Catalogue</h1>
        <p className="text-xs text-luxury-muted">Explore our hand-finished collection of fashion rings, necklaces, earrings and bracelets.</p>
      </div>

      {/* Control Bar (Search, Filter Triggers, Sorting) */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center py-4 border-y luxury-border bg-luxury-dark/40 px-4 rounded-md">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-muted" />
          <input
            type="text"
            placeholder="Search collections, metals, gems..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-luxury-grey text-sm text-luxury-text pl-10 pr-4 py-2.5 rounded border border-luxury-grey/80 focus:border-luxury-gold/50 focus:outline-none transition-colors"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setShowMobileFilters(true)}
            className="lg:hidden flex items-center gap-2 bg-luxury-grey border border-luxury-grey/80 text-luxury-text px-4 py-2.5 rounded text-sm hover:border-luxury-gold/30 transition-colors"
          >
            <SlidersHorizontal size={16} />
            <span>Filters</span>
          </button>

          {/* Sort Selector */}
          <div className="relative flex items-center gap-2 bg-luxury-grey border border-luxury-grey/80 text-luxury-text px-3 py-1.5 rounded text-sm">
            <ArrowUpDown size={16} className="text-luxury-muted" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-sm focus:outline-none text-luxury-text cursor-pointer pr-4"
            >
              <option value="newest" className="bg-luxury-grey">Newest Arrivals</option>
              <option value="price-asc" className="bg-luxury-grey">Price: Low to High</option>
              <option value="price-desc" className="bg-luxury-grey">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="flex gap-10 items-start">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block w-64 shrink-0 space-y-8 bg-luxury-dark/30 p-6 rounded-md border border-luxury-grey/30">
          <div className="flex justify-between items-center pb-4 border-b border-luxury-grey/60">
            <h3 className="font-serif text-lg text-luxury-gold">Filters</h3>
            {(selectedCategory !== "all" || searchQuery !== "") && (
              <button onClick={clearFilters} className="text-[10px] uppercase tracking-wider text-luxury-gold hover:underline font-semibold">
                Clear All
              </button>
            )}
          </div>

          {/* Category Filter */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-widest font-semibold text-luxury-text/80">Category</h4>
            <div className="space-y-2">
              <button
                onClick={() => setSelectedCategory("all")}
                className={`w-full text-left text-sm py-1 transition-colors ${
                  selectedCategory === "all" ? "text-luxury-gold font-medium" : "text-luxury-muted hover:text-luxury-text"
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`w-full text-left text-sm py-1 transition-colors ${
                    selectedCategory === cat.slug ? "text-luxury-gold font-medium" : "text-luxury-muted hover:text-luxury-text"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid Area */}
        <div className="flex-1 space-y-6">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="aspect-square bg-luxury-grey/30 border border-luxury-grey/60 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-24 space-y-4 bg-luxury-dark/30 rounded-lg border border-dashed border-luxury-grey/60">
              <p className="text-luxury-muted text-sm">No jewelry items found matching your filters.</p>
              <button
                onClick={clearFilters}
                className="bg-luxury-gold/15 text-luxury-gold border border-luxury-gold/30 px-6 py-2 rounded text-xs tracking-wider uppercase font-semibold hover:bg-luxury-gold hover:text-luxury-black transition-all duration-300"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm lg:hidden">
          <div className="w-80 h-full bg-luxury-dark p-6 space-y-8 flex flex-col justify-between overflow-y-auto animate-fade-in border-l border-luxury-gold/15">
            <div className="space-y-8">
              {/* Header */}
              <div className="flex justify-between items-center pb-4 border-b border-luxury-grey/60">
                <h3 className="font-serif text-lg text-luxury-gold">Filters</h3>
                <button onClick={() => setShowMobileFilters(false)} className="text-luxury-text hover:text-luxury-gold">
                  <X size={20} />
                </button>
              </div>

              {/* Category Filter */}
              <div className="space-y-3">
                <h4 className="text-xs uppercase tracking-widest font-semibold text-luxury-text/80">Category</h4>
                <div className="space-y-2">
                  <button
                    onClick={() => {
                      setSelectedCategory("all");
                      setShowMobileFilters(false);
                    }}
                    className={`w-full text-left text-sm py-1.5 transition-colors ${
                      selectedCategory === "all" ? "text-luxury-gold font-medium" : "text-luxury-muted"
                    }`}
                  >
                    All Categories
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setSelectedCategory(cat.slug);
                        setShowMobileFilters(false);
                      }}
                      className={`w-full text-left text-sm py-1.5 transition-colors ${
                        selectedCategory === cat.slug ? "text-luxury-gold font-medium" : "text-luxury-muted"
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Bottom Actions */}
            {(selectedCategory !== "all" || searchQuery !== "") && (
              <button
                onClick={() => {
                  clearFilters();
                  setShowMobileFilters(false);
                }}
                className="w-full bg-luxury-grey border border-luxury-grey/80 text-luxury-text text-xs tracking-wider uppercase font-semibold py-3 rounded"
              >
                Clear All Filters
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CataloguePage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-luxury-gold">Loading Catalogue...</div>}>
      <CatalogueContent />
    </Suspense>
  );
}
