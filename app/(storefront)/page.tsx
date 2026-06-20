"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, MessageCircle, Heart, Shield } from "lucide-react";
import { dbService } from "@/lib/services/db";
import { Category, Product } from "@/lib/types";
import ProductCard from "@/components/storefront/ProductCard";

export default function Homepage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadHomeData() {
      try {
        const cats = await dbService.getCategories();
        const prods = await dbService.getProducts({ onlyPublished: true });
        setCategories(cats);
        setFeaturedProducts(prods.filter((prod) => prod.is_featured));
      } catch (err) {
        console.error("Failed to load home page data:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadHomeData();
  }, []);

  return (
    <div className="animate-fade-in space-y-20 pb-20">
      {/* Hero Banner */}
      <section className="relative h-[80vh] w-full flex items-center justify-center overflow-hidden">
        {/* Backdrop Image */}
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1600&auto=format&fit=crop&q=80')" }}>
          <div className="absolute inset-0 bg-luxury-black/75 backdrop-brightness-75" />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center space-y-6">
          <div className="flex items-center justify-center gap-2 text-luxury-gold uppercase tracking-widest text-xs font-semibold">
            <Sparkles size={16} />
            <span>The Art of Fashion Jewelry</span>
            <Sparkles size={16} />
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-extralight tracking-wide leading-tight text-luxury-text">
            Eternal Elegance <br />
            <span className="text-luxury-gold font-light">Crafted For You</span>
          </h1>
          <p className="text-sm sm:text-base text-luxury-muted max-w-xl mx-auto font-light leading-relaxed">
            Discover a curated collection of premium artificial & fashion jewelry from Maison Farella. Select your pieces, enquire directly via WhatsApp, and let us attend to every detail.
          </p>
          <div className="pt-4">
            <Link
              href="/products"
              className="inline-flex items-center gap-3 bg-luxury-gold text-luxury-black hover:bg-luxury-gold-hover transition-all duration-300 font-semibold px-8 py-3.5 rounded tracking-widest uppercase text-xs"
            >
              <span>Discover the Collection</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* Bottom border detail */}
        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-luxury-gold/30 to-transparent" />
      </section>

      {/* Featured Collections / Categories */}
      <section className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="text-center space-y-3 mb-12">
          <p className="text-xs tracking-widest uppercase font-semibold text-luxury-gold">Browse by Category</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-luxury-text font-light">Our Collections</h2>
          <div className="w-12 h-[1px] bg-luxury-gold mx-auto" />
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-72 rounded-lg bg-luxury-grey/30 animate-pulse border border-luxury-grey/60" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="group relative h-72 rounded-lg overflow-hidden border border-luxury-grey/60 hover:border-luxury-gold/30 transition-all duration-500"
              >
                {/* Background image */}
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                  style={{ backgroundImage: `url('${category.image_url}')` }}
                >
                  <div className="absolute inset-0 bg-luxury-black/60 group-hover:bg-luxury-black/45 transition-colors duration-300" />
                </div>

                {/* Title & Arrow */}
                <div className="absolute inset-0 p-6 flex flex-col justify-end">
                  <span className="text-[10px] tracking-widest text-luxury-gold uppercase font-bold mb-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    Discover
                  </span>
                  <h3 className="font-serif text-xl text-luxury-text flex items-center gap-2 group-hover:text-luxury-gold transition-colors duration-300">
                    <span>{category.name}</span>
                    <ArrowRight size={18} className="translate-x-0 group-hover:translate-x-1 transition-transform" />
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products Showcase (Luxury Dark backdrop) */}
      <section className="bg-luxury-dark border-y luxury-border py-20 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-end gap-6 mb-12">
            <div className="space-y-3">
              <p className="text-xs tracking-widest uppercase font-semibold text-luxury-gold">Refined Selection</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-luxury-text font-light">Featured Pieces</h2>
            </div>
            <Link
              href="/products"
              className="text-xs tracking-widest uppercase font-semibold text-luxury-gold hover:text-luxury-gold-hover transition-colors flex items-center gap-2"
            >
              <span>View All Pieces</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="aspect-square rounded-lg bg-luxury-grey/30 animate-pulse border border-luxury-grey/60" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Brand Ethos & Process */}
      <section className="max-w-6xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-8 bg-luxury-grey rounded-lg border border-luxury-grey/60 hover:border-luxury-gold/25 transition-all duration-300 space-y-4 text-center">
          <div className="w-12 h-12 rounded-full bg-luxury-gold/10 flex items-center justify-center mx-auto text-luxury-gold">
            <Heart size={22} />
          </div>
          <h3 className="font-serif text-lg text-luxury-text">Crafted with Devotion</h3>
          <p className="text-xs text-luxury-muted leading-relaxed">
            Each jewelry piece is meticulously curated and hand-finished, ensuring unmatched fashion styling and premium quality.
          </p>
        </div>

        <div className="p-8 bg-luxury-grey rounded-lg border border-luxury-grey/60 hover:border-luxury-gold/25 transition-all duration-300 space-y-4 text-center">
          <div className="w-12 h-12 rounded-full bg-luxury-gold/10 flex items-center justify-center mx-auto text-luxury-gold">
            <MessageCircle size={22} />
          </div>
          <h3 className="font-serif text-lg text-luxury-text">Direct Communication</h3>
          <p className="text-xs text-luxury-muted leading-relaxed">
            No robotic systems. We discuss availability, sizing, design options, and order details directly with you on WhatsApp.
          </p>
        </div>

        <div className="p-8 bg-luxury-grey rounded-lg border border-luxury-grey/60 hover:border-luxury-gold/25 transition-all duration-300 space-y-4 text-center">
          <div className="w-12 h-12 rounded-full bg-luxury-gold/10 flex items-center justify-center mx-auto text-luxury-gold">
            <Shield size={22} />
          </div>
          <h3 className="font-serif text-lg text-luxury-text">Premium Materials</h3>
          <p className="text-xs text-luxury-muted leading-relaxed">
            We use premium skin-friendly alloys, high-quality plating, and fine zircon crystals to create beautiful, long-lasting fashion jewelry.
          </p>
        </div>
      </section>
    </div>
  );
}
