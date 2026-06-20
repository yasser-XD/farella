"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingBag, Check, Sparkles, AlertCircle } from "lucide-react";
import { dbService } from "@/lib/services/db";
import { Product, ProductVariant } from "@/lib/types";
import { useCart } from "@/hooks/useCart";
import ProductCard from "@/components/storefront/ProductCard";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function ProductDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const { slug } = resolvedParams;

  // State
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  // Cart operations
  const { addItem } = useCart();

  useEffect(() => {
    async function loadProductData() {
      setIsLoading(true);
      try {
        const prod = await dbService.getProductBySlug(slug);
        if (prod) {
          setProduct(prod);
          setSelectedVariant(prod.variants?.[0]);
          
          // Load related products (excluding current product)
          const allProds = await dbService.getProducts({ onlyPublished: true });
          const related = allProds
            .filter((p) => p.category_id === prod.category_id && p.id !== prod.id)
            .slice(0, 4);
          setRelatedProducts(related);
        }
      } catch (err) {
        console.error("Failed to load product details:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadProductData();
  }, [slug]);

  // Handle case where product doesn't exist
  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-24 text-center text-luxury-gold">
        Loading product details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center space-y-6">
        <AlertCircle size={48} className="mx-auto text-red-500" />
        <h1 className="font-serif text-2xl text-luxury-text">Product Not Found</h1>
        <p className="text-sm text-luxury-muted">The jewelry piece you are looking for does not exist or has been removed.</p>
        <Link href="/products" className="inline-flex items-center gap-2 text-luxury-gold hover:underline">
          <ArrowLeft size={16} />
          <span>Back to Catalogue</span>
        </Link>
      </div>
    );
  }

  // Get active price (variant price override or base price)
  const currentPrice = selectedVariant?.price_override ?? product.price;

  // Add to cart action
  const handleAddToCart = () => {
    if (!selectedVariant || !selectedVariant.is_available) return;

    addItem({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      variantId: selectedVariant.id,
      variantName: selectedVariant.name,
      price: currentPrice,
      image: product.images?.[0]?.url || "",
      quantity: quantity,
    });

    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 animate-fade-in space-y-16">
      {/* Back Link */}
      <Link
        href="/products"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-luxury-gold hover:text-luxury-gold-hover transition-colors"
      >
        <ArrowLeft size={14} />
        <span>Back to Catalogue</span>
      </Link>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
        {/* Left column: Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square bg-luxury-dark rounded-lg overflow-hidden border border-luxury-grey/60 relative">
            {product.images && product.images.length > 0 ? (
              <img
                src={product.images[activeImageIndex].url}
                alt={product.images[activeImageIndex].alt_text || product.name}
                className="w-full h-full object-cover transition-all duration-500"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-luxury-muted">
                No Image Available
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2">
              {product.images.map((img, index) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImageIndex(index)}
                  className={`relative aspect-square w-20 rounded overflow-hidden border shrink-0 transition-all ${
                    activeImageIndex === index ? "border-luxury-gold scale-95" : "border-luxury-grey/80 hover:border-luxury-gold/50"
                  }`}
                >
                  <img src={img.url} alt={img.alt_text || `Thumbnail ${index + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right column: Product Info & Actions */}
        <div className="space-y-8 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="space-y-2">
              {product.category && (
                <p className="text-xs tracking-widest text-luxury-gold uppercase font-semibold">
                  {product.category.name}
                </p>
              )}
              <h1 className="font-serif text-3xl md:text-4xl text-luxury-text font-light leading-tight">
                {product.name}
              </h1>
              <div className="flex items-center gap-4 pt-1">
                {product.material && (
                  <span className="text-xs uppercase tracking-wider bg-luxury-grey border border-luxury-grey/80 text-luxury-muted px-3 py-1 rounded">
                    Material: {product.material}
                  </span>
                )}
                {selectedVariant && (
                  <span
                    className={`text-xs px-2.5 py-1 rounded font-medium border ${
                      selectedVariant.is_available
                        ? "text-emerald-500 border-emerald-500/20 bg-emerald-500/5"
                        : "text-red-500 border-red-500/20 bg-red-500/5"
                    }`}
                  >
                    {selectedVariant.is_available ? "In Stock & Ready" : "Out of Stock"}
                  </span>
                )}
              </div>
            </div>

            {/* Price display */}
            <div className="flex items-baseline space-x-3 pt-2">
              <span className="text-2xl md:text-3xl text-luxury-gold font-semibold">
                ₹{currentPrice.toLocaleString("en-IN")}
              </span>
              {product.compare_price && (
                <span className="text-base text-luxury-muted line-through">
                  ₹{product.compare_price.toLocaleString("en-IN")}
                </span>
              )}
            </div>

            {/* Short Desc */}
            <p className="text-sm text-luxury-muted leading-relaxed font-light">
              {product.short_desc}
            </p>

            {/* Variants Selector */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-luxury-grey/50">
                <span className="text-xs uppercase tracking-widest text-luxury-muted font-bold block">
                  Select Options
                </span>
                <div className="flex flex-wrap gap-3">
                  {product.variants.map((v) => {
                    const isSelected = selectedVariant?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        onClick={() => {
                          setSelectedVariant(v);
                          setQuantity(1); // Reset quantity on variant switch
                        }}
                        disabled={!v.is_available}
                        className={`text-xs px-4 py-2.5 rounded border transition-all ${
                          !v.is_available
                            ? "border-luxury-grey bg-luxury-grey/30 text-luxury-muted/40 cursor-not-allowed line-through"
                            : isSelected
                            ? "border-luxury-gold bg-luxury-gold text-luxury-black font-semibold shadow-lg shadow-luxury-gold/10"
                            : "border-luxury-grey bg-luxury-grey hover:border-luxury-gold/50 text-luxury-text"
                        }`}
                      >
                        {v.name}
                        {v.price_override && ` (+₹${(v.price_override - product.price).toLocaleString("en-IN")})`}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Add to Cart Actions */}
          <div className="space-y-4 pt-6 border-t border-luxury-grey/50">
            {selectedVariant?.is_available ? (
              <div className="flex gap-4 items-stretch">
                {/* Quantity */}
                <div className="flex items-center bg-luxury-grey border border-luxury-grey/80 rounded overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 text-luxury-muted hover:text-luxury-gold transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-luxury-text">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-3 text-luxury-muted hover:text-luxury-gold transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {/* Add Button */}
                <button
                  onClick={handleAddToCart}
                  className={`flex-1 flex items-center justify-center gap-3 py-3 px-6 rounded uppercase tracking-widest text-xs font-bold transition-all duration-300 ${
                    addedToCart
                      ? "bg-emerald-500 text-luxury-black hover:bg-emerald-600"
                      : "bg-luxury-gold text-luxury-black hover:bg-luxury-gold-hover shadow-lg shadow-luxury-gold/10"
                  }`}
                >
                  {addedToCart ? (
                    <>
                      <Check size={16} />
                      <span>Added to Cart!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={16} />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <button
                disabled
                className="w-full py-4 bg-luxury-grey text-luxury-muted/50 border border-luxury-grey/80 rounded uppercase tracking-widest text-xs font-bold cursor-not-allowed"
              >
                Out of Stock
              </button>
            )}

            {/* Note about WhatsApp checkout */}
            <p className="text-[10px] text-luxury-muted text-center leading-relaxed">
              Order request will be processed directly with the owner on WhatsApp. No online transactions are made here.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs / Description Details */}
      <div className="border-t border-luxury-grey/60 pt-10">
        <div className="max-w-3xl space-y-4">
          <h3 className="font-serif text-xl text-luxury-gold font-light">Product Description</h3>
          <p className="text-sm text-luxury-muted leading-relaxed font-light whitespace-pre-line">
            {product.description}
          </p>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="space-y-8 border-t border-luxury-grey/60 pt-12">
          <div className="flex justify-between items-end">
            <h3 className="font-serif text-2xl text-luxury-text font-light">You May Also Like</h3>
            <Link href="/products" className="text-xs uppercase tracking-wider text-luxury-gold hover:underline">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
