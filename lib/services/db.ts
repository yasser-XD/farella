import { createClient } from "@/lib/supabase/client";
import { Category, Product, ProductVariant, ProductImage, Enquiry, CartItem } from "@/lib/types";
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from "@/lib/mock-data";

// Helper to check if Supabase is properly configured
const isSupabaseConfigured = () => {
  return (
    typeof window !== "undefined" &&
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://your-project-id.supabase.co" &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== "your-supabase-anon-key"
  );
};

// --- LOCAL STORAGE BACKED MOCK DATABASE ---
const STORAGE_PREFIX = "farella_db_";

const getLocalData = <T>(key: string): T[] => {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
  return data ? JSON.parse(data) : [];
};

const setLocalData = <T>(key: string, data: T[]): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(data));
  }
};

// Seed Local Storage database if empty
export const seedLocalDb = (force = false) => {
  if (typeof window === "undefined") return;

  const hasCategories = localStorage.getItem(`${STORAGE_PREFIX}categories`);
  const hasProducts = localStorage.getItem(`${STORAGE_PREFIX}products`);

  if (!hasCategories || force) {
    setLocalData("categories", MOCK_CATEGORIES);
  }

  if (!hasProducts || force) {
    // Flatten products, variants, and images for relational local database representation
    const productsToStore: Product[] = [];
    const variantsToStore: ProductVariant[] = [];
    const imagesToStore: ProductImage[] = [];

    MOCK_PRODUCTS.forEach((p) => {
      const { variants, images, category, ...baseProduct } = p;
      productsToStore.push(baseProduct as Product);

      if (variants) {
        variantsToStore.push(...variants);
      }
      if (images) {
        imagesToStore.push(...images);
      }
    });

    setLocalData("products", productsToStore);
    setLocalData("variants", variantsToStore);
    setLocalData("images", imagesToStore);
    setLocalData("enquiries", [] as Enquiry[]);
  }
};

// Initialize seeding
if (typeof window !== "undefined") {
  seedLocalDb();
}

// --- DATABASE SERVICE INTERFACE ---
export const dbService = {
  // --- CATEGORIES ---
  async getCategories(): Promise<Category[]> {
    if (isSupabaseConfigured()) {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("categories")
          .select("*")
          .order("sort_order", { ascending: true });
        if (error) throw error;
        return data || [];
      } catch (err) {
        console.error("Supabase categories fetch failed, falling back to local:", err);
      }
    }
    return getLocalData<Category>("categories").filter((c) => c.is_active);
  },

  async getAllCategoriesAdmin(): Promise<Category[]> {
    if (isSupabaseConfigured()) {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("categories")
          .select("*")
          .order("sort_order", { ascending: true });
        if (error) throw error;
        return data || [];
      } catch (err) {
        console.error("Supabase categories admin fetch failed, falling back to local:", err);
      }
    }
    return getLocalData<Category>("categories");
  },

  async createCategory(category: Omit<Category, "id">): Promise<Category> {
    const newCategory: Category = {
      ...category,
      id: `cat-${Date.now()}`,
    };

    if (isSupabaseConfigured()) {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("categories")
          .insert([category])
          .select()
          .single();
        if (error) throw error;
        return data;
      } catch (err) {
        console.error("Supabase category creation failed, using local:", err);
      }
    }

    const categories = getLocalData<Category>("categories");
    categories.push(newCategory);
    setLocalData("categories", categories);
    return newCategory;
  },

  async updateCategory(id: string, category: Partial<Category>): Promise<Category> {
    if (isSupabaseConfigured()) {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("categories")
          .update(category)
          .eq("id", id)
          .select()
          .single();
        if (error) throw error;
        return data;
      } catch (err) {
        console.error("Supabase category update failed, using local:", err);
      }
    }

    const categories = getLocalData<Category>("categories");
    const idx = categories.findIndex((c) => c.id === id);
    if (idx !== -1) {
      categories[idx] = { ...categories[idx], ...category };
      setLocalData("categories", categories);
      return categories[idx];
    }
    throw new Error("Category not found");
  },

  async deleteCategory(id: string): Promise<boolean> {
    if (isSupabaseConfigured()) {
      try {
        const supabase = createClient();
        const { error } = await supabase.from("categories").delete().eq("id", id);
        if (error) throw error;
        return true;
      } catch (err) {
        console.error("Supabase category deletion failed, using local:", err);
      }
    }

    const categories = getLocalData<Category>("categories");
    const filtered = categories.filter((c) => c.id !== id);
    setLocalData("categories", filtered);
    return true;
  },

  // --- PRODUCTS ---
  async getProducts(filters?: {
    categorySlug?: string;
    material?: string;
    searchQuery?: string;
    onlyPublished?: boolean;
  }): Promise<Product[]> {
    if (isSupabaseConfigured()) {
      try {
        const supabase = createClient();
        let query = supabase.from("products").select(`
          *,
          category:categories(*),
          variants:product_variants(*),
          images:product_images(*)
        `);

        if (filters?.onlyPublished !== false) {
          query = query.eq("is_published", true);
        }

        if (filters?.categorySlug && filters.categorySlug !== "all") {
          // Join condition search
          const { data: catData } = await supabase
            .from("categories")
            .select("id")
            .eq("slug", filters.categorySlug)
            .single();
          if (catData) {
            query = query.eq("category_id", catData.id);
          }
        }

        if (filters?.material && filters.material !== "all") {
          query = query.eq("material", filters.material);
        }

        const { data, error } = await query;
        if (error) throw error;

        let results = (data || []) as Product[];

        if (filters?.searchQuery) {
          const q = filters.searchQuery.toLowerCase();
          results = results.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              (p.short_desc && p.short_desc.toLowerCase().includes(q)) ||
              p.tags?.some((t) => t.toLowerCase().includes(q))
          );
        }

        return results;
      } catch (err) {
        console.error("Supabase products fetch failed, falling back to local:", err);
      }
    }

    // Local Storage matching
    const products = getLocalData<Product>("products");
    const variants = getLocalData<ProductVariant>("variants");
    const images = getLocalData<ProductImage>("images");
    const categories = getLocalData<Category>("categories");

    let results = products.map((p) => {
      return {
        ...p,
        category: categories.find((c) => c.id === p.category_id) || null,
        variants: variants.filter((v) => v.product_id === p.id).sort((a, b) => a.sort_order - b.sort_order),
        images: images.filter((i) => i.product_id === p.id).sort((a, b) => a.sort_order - b.sort_order),
      };
    });

    if (filters?.onlyPublished !== false) {
      results = results.filter((p) => p.is_published);
    }

    if (filters?.categorySlug && filters.categorySlug !== "all") {
      results = results.filter((p) => p.category?.slug === filters.categorySlug);
    }

    if (filters?.material && filters.material !== "all") {
      results = results.filter((p) => p.material === filters.material);
    }

    if (filters?.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      results = results.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.short_desc?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }

    return results;
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    if (isSupabaseConfigured()) {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("products")
          .select(`
            *,
            category:categories(*),
            variants:product_variants(*),
            images:product_images(*)
          `)
          .eq("slug", slug)
          .maybeSingle();
        if (error) throw error;
        return data || null;
      } catch (err) {
        console.error("Supabase product by slug failed, using local:", err);
      }
    }

    const products = await this.getProducts({ onlyPublished: false });
    return products.find((p) => p.slug === slug) || null;
  },

  async createProduct(
    product: Omit<Product, "id" | "variants" | "images" | "category">,
    variants: Omit<ProductVariant, "id" | "product_id">[],
    images: { url: string; alt_text?: string; is_primary: boolean; sort_order: number }[]
  ): Promise<Product> {
    const productId = `prod-${Date.now()}`;
    const newProduct: Product = {
      ...product,
      id: productId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured()) {
      try {
        const supabase = createClient();
        // Insert product
        const { data: pData, error: pErr } = await supabase
          .from("products")
          .insert([product])
          .select()
          .single();
        if (pErr) throw pErr;

        // Insert variants
        if (variants.length > 0) {
          const variantsWithId = variants.map((v) => ({ ...v, product_id: pData.id }));
          const { error: vErr } = await supabase.from("product_variants").insert(variantsWithId);
          if (vErr) throw vErr;
        }

        // Insert images
        if (images.length > 0) {
          const imagesWithId = images.map((i) => ({ ...i, product_id: pData.id }));
          const { error: iErr } = await supabase.from("product_images").insert(imagesWithId);
          if (iErr) throw iErr;
        }

        // Fetch back full product
        const { data: fullProduct } = await supabase
          .from("products")
          .select("*, category:categories(*), variants:product_variants(*), images:product_images(*)")
          .eq("id", pData.id)
          .single();
        return fullProduct;
      } catch (err) {
        console.error("Supabase product creation failed, using local storage:", err);
      }
    }

    // Local Storage logic
    const products = getLocalData<Product>("products");
    products.push(newProduct);
    setLocalData("products", products);

    const localVariants = getLocalData<ProductVariant>("variants");
    const newVariants = variants.map((v, index) => ({
      ...v,
      id: `var-${Date.now()}-${index}`,
      product_id: productId,
    }));
    localVariants.push(...newVariants);
    setLocalData("variants", localVariants);

    const localImages = getLocalData<ProductImage>("images");
    const newImages = images.map((img, index) => ({
      ...img,
      id: `img-${Date.now()}-${index}`,
      product_id: productId,
    }));
    localImages.push(...newImages);
    setLocalData("images", localImages);

    return {
      ...newProduct,
      variants: newVariants,
      images: newImages,
    };
  },

  async updateProduct(
    id: string,
    product: Partial<Product>,
    variants: ProductVariant[],
    images: ProductImage[]
  ): Promise<Product> {
    if (isSupabaseConfigured()) {
      try {
        const supabase = createClient();
        // Update product base details
        const { error: pErr } = await supabase
          .from("products")
          .update(product)
          .eq("id", id);
        if (pErr) throw pErr;

        // Delete old variants and insert new ones
        await supabase.from("product_variants").delete().eq("product_id", id);
        if (variants.length > 0) {
          const cleanVariants = variants.map(v => ({
            name: v.name,
            price_override: v.price_override,
            is_available: v.is_available,
            sort_order: v.sort_order,
            product_id: id
          }));
          const { error: vErr } = await supabase.from("product_variants").insert(cleanVariants);
          if (vErr) throw vErr;
        }

        // Delete old images and insert new ones
        await supabase.from("product_images").delete().eq("product_id", id);
        if (images.length > 0) {
          const cleanImages = images.map(img => ({
            url: img.url,
            alt_text: img.alt_text,
            is_primary: img.is_primary,
            sort_order: img.sort_order,
            product_id: id
          }));
          const { error: iErr } = await supabase.from("product_images").insert(cleanImages);
          if (iErr) throw iErr;
        }

        // Fetch updated full product
        const { data: fullProduct } = await supabase
          .from("products")
          .select("*, category:categories(*), variants:product_variants(*), images:product_images(*)")
          .eq("id", id)
          .single();
        return fullProduct;
      } catch (err) {
        console.error("Supabase product update failed, using local storage:", err);
      }
    }

    // Local Storage logic
    const products = getLocalData<Product>("products");
    const pIdx = products.findIndex((p) => p.id === id);
    if (pIdx !== -1) {
      products[pIdx] = { ...products[pIdx], ...product, updated_at: new Date().toISOString() };
      setLocalData("products", products);
    }

    // Replace variants for this product
    let localVariants = getLocalData<ProductVariant>("variants");
    localVariants = localVariants.filter((v) => v.product_id !== id);
    const savedVariants = variants.map((v, index) => ({
      ...v,
      id: v.id && !v.id.startsWith("var-temp") ? v.id : `var-${Date.now()}-${index}`,
      product_id: id,
    }));
    localVariants.push(...savedVariants);
    setLocalData("variants", localVariants);

    // Replace images for this product
    let localImages = getLocalData<ProductImage>("images");
    localImages = localImages.filter((img) => img.product_id !== id);
    const savedImages = images.map((img, index) => ({
      ...img,
      id: img.id && !img.id.startsWith("img-temp") ? img.id : `img-${Date.now()}-${index}`,
      product_id: id,
    }));
    localImages.push(...savedImages);
    setLocalData("images", localImages);

    return {
      ...products[pIdx],
      variants: savedVariants,
      images: savedImages,
    };
  },

  async deleteProduct(id: string): Promise<boolean> {
    if (isSupabaseConfigured()) {
      try {
        const supabase = createClient();
        const { error } = await supabase.from("products").delete().eq("id", id);
        if (error) throw error;
        return true;
      } catch (err) {
        console.error("Supabase product deletion failed, using local storage:", err);
      }
    }

    const products = getLocalData<Product>("products").filter((p) => p.id !== id);
    setLocalData("products", products);

    const variants = getLocalData<ProductVariant>("variants").filter((v) => v.product_id !== id);
    setLocalData("variants", variants);

    const images = getLocalData<ProductImage>("images").filter((img) => img.product_id !== id);
    setLocalData("images", images);

    return true;
  },

  // --- ENQUIRIES ---
  async getEnquiries(): Promise<Enquiry[]> {
    if (isSupabaseConfigured()) {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("enquiries")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) throw error;
        return (data || []) as Enquiry[];
      } catch (err) {
        console.error("Supabase enquiries fetch failed, falling back to local storage:", err);
      }
    }
    return getLocalData<Enquiry>("enquiries");
  },

  async createEnquiry(enquiry: Omit<Enquiry, "id" | "created_at">): Promise<Enquiry> {
    const newEnquiry: Enquiry = {
      ...enquiry,
      id: `enq-${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured()) {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("enquiries")
          .insert([
            {
              customer_name: enquiry.customer_name,
              customer_phone: enquiry.customer_phone,
              customer_city: enquiry.customer_city,
              customer_note: enquiry.customer_note,
              items: enquiry.items,
              estimated_total: enquiry.estimated_total,
            },
          ])
          .select()
          .single();
        if (error) throw error;
        return data as Enquiry;
      } catch (err) {
        console.error("Supabase enquiry logging failed, logging to local storage:", err);
      }
    }

    const enquiries = getLocalData<Enquiry>("enquiries");
    enquiries.unshift(newEnquiry);
    setLocalData("enquiries", enquiries);
    return newEnquiry;
  },
};
