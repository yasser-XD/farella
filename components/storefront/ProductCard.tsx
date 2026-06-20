import Link from "next/link";
import Image from "next/image";
import { Product } from "../../lib/types";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const primaryImage = product.images?.find((img) => img.is_primary) || product.images?.[0];
  const secondaryImage = product.images?.find((img) => !img.is_primary) || primaryImage;

  const discountPercent = product.compare_price
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col bg-luxury-grey rounded-lg overflow-hidden border border-luxury-grey/60 hover:border-luxury-gold/30 transition-all duration-500 hover:shadow-xl hover:shadow-luxury-gold/5"
    >
      {/* Image Container */}
      <div className="relative aspect-square w-full overflow-hidden bg-luxury-black/50">
        {/* Discount Badge */}
        {discountPercent > 0 && (
          <span className="absolute top-3 left-3 z-10 bg-luxury-gold text-luxury-black text-[10px] tracking-wider uppercase font-bold px-2 py-1 rounded">
            {discountPercent}% OFF
          </span>
        )}

        {/* Primary Image */}
        {primaryImage && (
          <img
            src={primaryImage.url}
            alt={primaryImage.alt_text || product.name}
            className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 ${
              secondaryImage && secondaryImage !== primaryImage ? "group-hover:opacity-0" : ""
            }`}
            loading="lazy"
          />
        )}

        {/* Secondary Hover Image */}
        {secondaryImage && secondaryImage !== primaryImage && (
          <img
            src={secondaryImage.url}
            alt={secondaryImage.alt_text || product.name}
            className="absolute inset-0 w-full h-full object-cover opacity-0 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-110"
            loading="lazy"
          />
        )}

        {/* Quick View Overlay */}
        <div className="absolute inset-0 bg-luxury-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
          <span className="bg-luxury-black/85 backdrop-blur-sm text-luxury-gold text-xs tracking-widest uppercase font-semibold py-2 px-4 rounded border border-luxury-gold/20 shadow-lg translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
            View Details
          </span>
        </div>
      </div>

      {/* Details Container */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1">
          {product.category && (
            <p className="text-[10px] tracking-widest text-luxury-gold uppercase font-semibold">
              {product.category.name}
            </p>
          )}
          <h3 className="font-serif text-base text-luxury-text group-hover:text-luxury-gold transition-colors duration-300 line-clamp-1">
            {product.name}
          </h3>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-baseline space-x-2">
            <span className="text-luxury-gold font-semibold text-base">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            {product.compare_price && (
              <span className="text-xs text-luxury-muted line-through">
                ₹{product.compare_price.toLocaleString("en-IN")}
              </span>
            )}
          </div>
          {product.material && (
            <span className="text-[10px] bg-luxury-black/40 text-luxury-muted border border-luxury-grey/80 px-2 py-0.5 rounded uppercase tracking-wider font-medium">
              {product.material}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
