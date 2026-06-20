"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Upload,
  Check,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { dbService } from "@/lib/services/db";
import { createClient } from "@/lib/supabase/client";
import { Category, Product, ProductVariant, ProductImage } from "@/lib/types";
import imageCompression from "browser-image-compression";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EditProductPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const router = useRouter();

  // Load lists
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingProduct, setLoadingProduct] = useState(true);

  // Form Fields
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [comparePrice, setComparePrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [material, setMaterial] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);

  // Variants Fields
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [newVarName, setNewVarName] = useState("");
  const [newVarPriceOverride, setNewVarPriceOverride] = useState("");

  // Images Fields
  const [images, setImages] = useState<ProductImage[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  // Status
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSupabase, setIsSupabase] = useState(false);

  useEffect(() => {
    const supabaseConfigured =
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://your-project-id.supabase.co" &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== "your-supabase-anon-key";
    setIsSupabase(!!supabaseConfigured);

    async function loadData() {
      try {
        // Fetch categories first
        const cats = await dbService.getAllCategoriesAdmin();
        setCategories(cats);
        setLoadingCats(false);

        // Fetch products and find the matching product by ID
        const prods = await dbService.getProducts({ onlyPublished: false });
        const prod = prods.find((p) => p.id === id);

        if (prod) {
          setName(prod.name);
          setSlug(prod.slug);
          setShortDesc(prod.short_desc || "");
          setDescription(prod.description || "");
          setPrice(prod.price.toString());
          setComparePrice(prod.compare_price ? prod.compare_price.toString() : "");
          setCategoryId(prod.category_id || (cats.length > 0 ? cats[0].id : ""));
          setMaterial(prod.material || "");
          setTagsInput(prod.tags ? prod.tags.join(", ") : "");
          setIsPublished(prod.is_published);
          setIsFeatured(prod.is_featured);
          setVariants(prod.variants || []);
          setImages(prod.images || []);
        } else {
          setError("Product not found");
        }
      } catch (err) {
        console.error("Failed to load product data:", err);
        setError("Failed to load data");
      } finally {
        setLoadingProduct(false);
      }
    }
    loadData();
  }, [id]);

  // Variant operations
  const handleAddVariant = () => {
    if (!newVarName) return;
    setVariants([
      ...variants,
      {
        id: `var-temp-${Date.now()}`,
        product_id: id,
        name: newVarName,
        price_override: newVarPriceOverride ? Number(newVarPriceOverride) : null,
        is_available: true,
        sort_order: variants.length + 1,
      },
    ]);
    setNewVarName("");
    setNewVarPriceOverride("");
  };

  const handleRemoveVariant = (varId: string) => {
    setVariants(variants.filter((v) => v.id !== varId));
  };

  const handleToggleVariantAvailable = (varId: string) => {
    setVariants(
      variants.map((v) =>
        v.id === varId ? { ...v, is_available: !v.is_available } : v
      )
    );
  };

  // Image operations
  const handleAddImageUrl = () => {
    if (!newImageUrl) return;
    setImages([
      ...images,
      {
        id: `img-temp-${Date.now()}`,
        product_id: id,
        url: newImageUrl,
        alt_text: name,
        is_primary: images.length === 0,
        sort_order: images.length + 1,
      },
    ]);
    setNewImageUrl("");
  };

  const handleRemoveImage = (imgId: string) => {
    const updated = images.filter((img) => img.id !== imgId);
    if (images.find((img) => img.id === imgId)?.is_primary && updated.length > 0) {
      updated[0].is_primary = true;
    }
    setImages(updated);
  };

  const handleSetPrimaryImage = (imgId: string) => {
    setImages(
      images.map((img) => ({
        ...img,
        is_primary: img.id === imgId,
      }))
    );
  };

  // Upload file handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploadingImage(true);

    try {
      const options = {
        maxSizeMB: 0.8,
        maxWidthOrHeight: 1200,
        useWebWorker: true,
        fileType: "image/webp",
      };
      const compressedFile = await imageCompression(file, options);

      if (isSupabase) {
        const supabase = createClient();
        const fileExt = file.name.split(".").pop();
        const fileName = `${Date.now()}.${fileExt}`;
        const filePath = `products/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(filePath, compressedFile);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from("product-images").getPublicUrl(filePath);

        setImages([
          ...images,
          {
            id: `img-temp-${Date.now()}`,
            product_id: id,
            url: data.publicUrl,
            alt_text: name || file.name,
            is_primary: images.length === 0,
            sort_order: images.length + 1,
          },
        ]);
      } else {
        const reader = new FileReader();
        reader.readAsDataURL(compressedFile);
        reader.onloadend = () => {
          setImages([
            ...images,
            {
              id: `img-temp-${Date.now()}`,
              product_id: id,
              url: reader.result as string,
              alt_text: name || file.name,
              is_primary: images.length === 0,
              sort_order: images.length + 1,
            },
          ]);
        };
      }
    } catch (err: any) {
      setError(err.message || "Failed to compress or upload image file");
      console.error(err);
    } finally {
      setUploadingImage(false);
    }
  };

  // Submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !slug || !price || !categoryId) {
      setError("Please fill in all required fields");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const tags = tagsInput
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag !== "");

      const productPayload = {
        name,
        slug,
        short_desc: shortDesc || undefined,
        description: description || undefined,
        price: Number(price),
        compare_price: comparePrice ? Number(comparePrice) : null,
        category_id: categoryId,
        material,
        tags,
        is_published: isPublished,
        is_featured: isFeatured,
      };

      await dbService.updateProduct(id, productPayload, variants, images);
      setSuccess(true);
      setTimeout(() => {
        router.push("/admin/products");
      }, 1500);
    } catch (err: any) {
      setError(err.message || "Failed to update product");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingProduct) {
    return <div className="text-center py-20 text-luxury-gold">Loading product details...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-fade-in pb-20">
      {/* Back button */}
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-luxury-gold hover:text-luxury-gold-hover transition-colors font-semibold"
        >
          <ArrowLeft size={14} />
          <span>Back to Products</span>
        </Link>
      </div>

      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl text-luxury-text font-light">Edit Jewelry Piece</h1>
        <p className="text-xs text-luxury-muted">Edit product details, pricing, variants and status.</p>
      </div>

      {/* Status banner */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded flex gap-3">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs rounded flex gap-3 font-semibold">
          <Check size={18} />
          <span>Product updated successfully! Redirecting...</span>
        </div>
      )}

      {/* Main form */}
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Basic details */}
        <div className="bg-luxury-grey rounded-lg border border-luxury-grey/60 p-6 space-y-6">
          <h2 className="font-serif text-lg text-luxury-gold font-light border-b border-luxury-black/35 pb-2">
            Base Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name */}
            <div className="space-y-1.5">
              <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
                Jewelry Name *
              </label>
              <input
                type="text"
                required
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
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2.5 rounded border border-luxury-grey focus:border-luxury-gold/50 focus:outline-none"
              />
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
                Category *
              </label>
              {loadingCats ? (
                <div className="text-xs text-luxury-muted">Loading categories...</div>
              ) : (
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-luxury-black text-sm text-luxury-text px-3 py-2.5 rounded border border-luxury-grey focus:border-luxury-gold/50 focus:outline-none cursor-pointer"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Price */}
            <div className="space-y-1.5">
              <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
                Base Price (₹) *
              </label>
              <input
                type="number"
                required
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2.5 rounded border border-luxury-grey focus:border-luxury-gold/50 focus:outline-none"
              />
            </div>

            {/* Compare Price */}
            <div className="space-y-1.5">
              <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
                Compare Price / Strike-through (₹)
              </label>
              <input
                type="number"
                min="0"
                value={comparePrice}
                onChange={(e) => setComparePrice(e.target.value)}
                className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2.5 rounded border border-luxury-grey focus:border-luxury-gold/50 focus:outline-none"
              />
            </div>
          </div>

          {/* Short description */}
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
              Short Description
            </label>
            <input
              type="text"
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2.5 rounded border border-luxury-grey focus:border-luxury-gold/50 focus:outline-none"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
              Detailed Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2.5 rounded border border-luxury-grey focus:border-luxury-gold/50 focus:outline-none resize-y"
            />
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
              Tags (Comma separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2.5 rounded border border-luxury-grey focus:border-luxury-gold/50 focus:outline-none"
            />
          </div>
        </div>

        {/* Section 2: Images */}
        <div className="bg-luxury-grey rounded-lg border border-luxury-grey/60 p-6 space-y-6">
          <h2 className="font-serif text-lg text-luxury-gold font-light border-b border-luxury-black/35 pb-2">
            Image Gallery
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* File Upload */}
            <div className="space-y-3">
              <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
                Upload Image File
              </label>
              <div className="relative border-2 border-dashed border-luxury-grey hover:border-luxury-gold/50 transition-colors rounded-lg h-32 flex flex-col justify-center items-center cursor-pointer bg-luxury-black/30">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  disabled={uploadingImage}
                />
                {uploadingImage ? (
                  <div className="flex flex-col items-center gap-2 text-luxury-gold">
                    <Loader2 className="animate-spin" size={24} />
                    <span className="text-[11px]">Uploading Image...</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-luxury-muted">
                    <Upload size={24} />
                    <span className="text-xs">Drag & Drop or Click to browse</span>
                  </div>
                )}
              </div>
            </div>

            {/* Direct URL */}
            <div className="space-y-3">
              <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
                Or Add External Image URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  className="flex-1 bg-luxury-black text-sm text-luxury-text px-4 py-2.5 rounded border border-luxury-grey focus:border-luxury-gold/50 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="bg-luxury-gold text-luxury-black font-semibold text-xs uppercase tracking-wider px-4 rounded hover:bg-luxury-gold-hover"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* Previews */}
          {images.length > 0 && (
            <div className="space-y-3">
              <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
                Uploaded Images
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {images.map((img) => (
                  <div
                    key={img.id}
                    className={`relative rounded-lg overflow-hidden border aspect-square group ${
                      img.is_primary ? "border-luxury-gold" : "border-luxury-grey"
                    }`}
                  >
                    <img src={img.url} alt={img.alt_text} className="w-full h-full object-cover" />

                    {/* Action overlays */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col justify-between p-2 transition-opacity">
                      <button
                        type="button"
                        onClick={() => handleSetPrimaryImage(img.id)}
                        className={`text-[9px] px-1.5 py-0.5 rounded font-semibold border self-start ${
                          img.is_primary
                            ? "bg-luxury-gold border-luxury-gold text-luxury-black"
                            : "bg-black/40 border-luxury-text text-luxury-text hover:bg-luxury-gold hover:text-luxury-black"
                        }`}
                      >
                        {img.is_primary ? "Primary" : "Set Primary"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveImage(img.id)}
                        className="self-end p-1 rounded bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-luxury-black border border-red-500/20 transition-all"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Section 3: Variants */}
        <div className="bg-luxury-grey rounded-lg border border-luxury-grey/60 p-6 space-y-6">
          <h2 className="font-serif text-lg text-luxury-gold font-light border-b border-luxury-black/35 pb-2">
            Variants & Sizes
          </h2>

          <div className="flex flex-col sm:flex-row gap-4 items-end bg-luxury-black/30 p-4 rounded border border-luxury-grey/60">
            <div className="flex-1 space-y-1.5 w-full">
              <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
                Variant Name
              </label>
              <input
                type="text"
                placeholder="Size 6"
                value={newVarName}
                onChange={(e) => setNewVarName(e.target.value)}
                className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2 rounded border border-luxury-grey"
              />
            </div>

            <div className="w-full sm:w-48 space-y-1.5">
              <label className="text-[11px] uppercase tracking-wider text-luxury-muted font-bold block">
                Price Override (₹)
              </label>
              <input
                type="number"
                placeholder="Use base price"
                value={newVarPriceOverride}
                onChange={(e) => setNewVarPriceOverride(e.target.value)}
                className="w-full bg-luxury-black text-sm text-luxury-text px-4 py-2 rounded border border-luxury-grey"
              />
            </div>

            <button
              type="button"
              onClick={handleAddVariant}
              className="bg-luxury-gold text-luxury-black font-semibold text-xs uppercase tracking-wider py-2 px-5 rounded hover:bg-luxury-gold-hover shrink-0 h-10 w-full sm:w-auto"
            >
              Add Option
            </button>
          </div>

          {/* Variants List */}
          {variants.length > 0 ? (
            <div className="w-full overflow-x-auto border border-luxury-grey rounded">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-luxury-black/35 text-[10px] uppercase tracking-wider text-luxury-muted font-bold bg-luxury-dark/30">
                    <th className="p-3">Option</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Availability</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {variants.map((v) => (
                    <tr key={v.id} className="border-b border-luxury-black/15 text-luxury-text hover:bg-luxury-black/10 transition-colors">
                      <td className="p-3 font-semibold">{v.name}</td>
                      <td className="p-3 text-luxury-gold font-medium">
                        {v.price_override ? `₹${v.price_override.toLocaleString("en-IN")}` : "Base price"}
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => handleToggleVariantAvailable(v.id)}
                          className={`text-[9px] px-2 py-0.5 rounded font-bold border transition-colors ${
                            v.is_available
                              ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-400"
                              : "bg-red-500/5 border-red-500/20 text-red-400"
                          }`}
                        >
                          {v.is_available ? "In Stock" : "Sold Out"}
                        </button>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveVariant(v.id)}
                          className="p-1 rounded text-red-400 hover:bg-red-500/10 transition-colors border border-transparent hover:border-red-500/20"
                        >
                          <Trash2 size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-luxury-muted">No variants added. The product will be listed without size options.</p>
          )}
        </div>

        {/* Section 4: Settings & Submission */}
        <div className="bg-luxury-grey rounded-lg border border-luxury-grey/60 p-6 space-y-6">
          <h2 className="font-serif text-lg text-luxury-gold font-light border-b border-luxury-black/35 pb-2">
            Settings & Visibility
          </h2>

          <div className="flex flex-col sm:flex-row gap-8">
            {/* Publish Toggle */}
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="w-4 h-4 bg-luxury-black border-luxury-grey text-luxury-gold rounded focus:ring-0 cursor-pointer"
              />
              <div>
                <span className="text-xs text-luxury-text font-semibold block">Publish Product</span>
                <span className="text-[10px] text-luxury-muted block">Visible inside the public storefront catalogue.</span>
              </div>
            </label>

            {/* Feature Toggle */}
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 bg-luxury-black border-luxury-grey text-luxury-gold rounded focus:ring-0 cursor-pointer"
              />
              <div>
                <span className="text-xs text-luxury-text font-semibold block">Featured Product</span>
                <span className="text-[10px] text-luxury-muted block">Showcase in the Featured Carousel on the Homepage.</span>
              </div>
            </label>
          </div>
        </div>

        {/* Submission actions */}
        <div className="flex gap-4 justify-end">
          <Link
            href="/admin/products"
            className="py-3 px-6 border border-luxury-grey/80 text-luxury-muted hover:text-luxury-text rounded uppercase tracking-widest text-xs font-semibold hover:bg-luxury-grey/30 transition-all"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 py-3 px-8 bg-luxury-gold text-luxury-black hover:bg-luxury-gold-hover disabled:opacity-50 rounded uppercase tracking-widest text-xs font-bold transition-all"
          >
            {submitting && <Loader2 className="animate-spin" size={14} />}
            <span>{submitting ? "Updating..." : "Update Jewelry Piece"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
