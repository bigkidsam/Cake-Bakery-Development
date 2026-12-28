'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PackagePlus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Plus,
  X,
  Sparkles,
  Upload,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { Product } from '@/components/CakeCustomizerModal';
import {
  BAKERY_INGREDIENTS,
  IngredientCategory,
  parseIngredientsJson,
} from '@/lib/ingredients';

const INGREDIENT_CATEGORIES: IngredientCategory[] = [
  'Basic Cake Ingredients',
  'Chocolate Cake Ingredients',
  'Cream & Decoration Ingredients',
  'Flavouring Ingredients',
  'Cake Filling Ingredients',
];

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [category, setCategory] = useState('bestseller');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [isPhotoCake, setIsPhotoCake] = useState(false);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [customIngredient, setCustomIngredient] = useState('');
  const [variants, setVariants] = useState<{ weightLabel: string; price: number }[]>([
    { weightLabel: '500g', price: 549 },
    { weightLabel: '1 kg', price: 999 },
  ]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.products) setProducts(data.products);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openAddModal = () => {
    setName('');
    setCategory('bestseller');
    setDescription('');
    setImageUrl('https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80');
    setGalleryImages([]);
    setNewGalleryUrl('');
    setUploadError('');
    setSaveError('');
    setIsPhotoCake(false);
    setSelectedIngredients([]);
    setCustomIngredient('');
    setVariants([
      { weightLabel: '500g', price: 599 },
      { weightLabel: '1 kg', price: 1099 },
    ]);
    setIsAddModalOpen(true);
  };

  const openEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setName(prod.name);
    setCategory(prod.category);
    setDescription(prod.description);
    setImageUrl(prod.imageUrl);
    try {
      const parsed = prod.galleryJson ? JSON.parse(prod.galleryJson) : [];
      setGalleryImages(Array.isArray(parsed) ? parsed.filter((u: string) => u && u !== prod.imageUrl) : []);
    } catch {
      setGalleryImages([]);
    }
    setNewGalleryUrl('');
    setUploadError('');
    setSaveError('');
    setIsPhotoCake(prod.isPhotoCake);
    setSelectedIngredients(parseIngredientsJson(prod.ingredientsJson));
    setCustomIngredient('');
    setVariants(prod.variants.map((v) => ({ weightLabel: v.weightLabel, price: v.price })));
  };

  const toggleIngredient = (ingName: string) => {
    setSelectedIngredients((prev) =>
      prev.includes(ingName) ? prev.filter((item) => item !== ingName) : [...prev, ingName]
    );
  };

  const handleAddCustomIngredient = () => {
    const trimmed = customIngredient.trim();
    if (!trimmed) return;
    if (!selectedIngredients.some((i) => i.toLowerCase() === trimmed.toLowerCase())) {
      setSelectedIngredients((prev) => [...prev, trimmed]);
    }
    setCustomIngredient('');
  };

  const handleLocalImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error || 'Failed to upload image.');
        return;
      }
      if (data.url) {
        setImageUrl(data.url);
      }
    } catch {
      setUploadError('Upload failed. Please try again.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleGalleryFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadError('');
    setUploadingGallery(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        const data = await res.json();
        if (!res.ok) {
          setUploadError(data.error || 'Failed to upload one or more gallery images.');
          break;
        }
        if (data.url) uploadedUrls.push(data.url);
      }
      if (uploadedUrls.length > 0) {
        setGalleryImages((prev) => Array.from(new Set([...prev, ...uploadedUrls])));
      }
    } catch {
      setUploadError('Gallery upload failed. Please try again.');
    } finally {
      setUploadingGallery(false);
      e.target.value = '';
    }
  };

  const handleAddGalleryUrl = () => {
    const trimmed = newGalleryUrl.trim();
    if (!trimmed) return;
    if (!galleryImages.includes(trimmed) && trimmed !== imageUrl) {
      setGalleryImages((prev) => [...prev, trimmed]);
    }
    setNewGalleryUrl('');
  };

  const handleToggleStock = async (cake: any) => {
    try {
      const newStatus = !cake.isActive;
      // Optimistic update
      setProducts((prev) =>
        prev.map((p) => (p.id === cake.id ? { ...p, isActive: newStatus } : p))
      );

      await fetch(`/api/products/${cake.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: newStatus }),
      });
    } catch (err) {
      console.error('Failed to toggle stock status:', err);
      fetchProducts();
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError('');
    setSaving(true);
    try {
      const ingredientsJson =
        selectedIngredients.length > 0 ? JSON.stringify(selectedIngredients) : null;
      const cleanGallery = galleryImages.filter((u) => u && u !== imageUrl);
      const galleryJson = cleanGallery.length > 0 ? JSON.stringify(cleanGallery) : null;

      if (editingProduct) {
        // Update
        const res = await fetch(`/api/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            category,
            description,
            imageUrl,
            galleryJson,
            ingredientsJson,
            isPhotoCake,
            variants,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setSaveError(data.error || data.details || 'Failed to update product.');
          return;
        }
        setEditingProduct(null);
        fetchProducts();
      } else {
        // Create
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            category,
            description,
            imageUrl,
            galleryJson,
            ingredientsJson,
            isPhotoCake,
            variants,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setSaveError(data.error || data.details || 'Failed to create product.');
          return;
        }
        setIsAddModalOpen(false);
        fetchProducts();
      }
    } catch (err: any) {
      console.error('Save failed:', err);
      setSaveError(err?.message || 'Network error while saving product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product from the catalog?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) fetchProducts();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const handleVariantPriceChange = (index: number, newPrice: number) => {
    setVariants((prev) =>
      prev.map((v, i) => (i === index ? { ...v, price: newPrice } : v))
    );
  };

  const handleAddVariantRow = () => {
    setVariants((prev) => [...prev, { weightLabel: '2 kg', price: 1999 }]);
  };

  const handleRemoveVariantRow = (index: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-slate-900">
            Products &amp; Pricing Management
          </h1>
          <p className="text-xs text-slate-600">
            Manage cakes, pastries, patties, cupcakes, and jar desserts with stock toggles &amp; variant pricing
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={openAddModal}
          className="inline-flex items-center gap-2 bg-bakery-600 hover:bg-bakery-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </motion.button>
      </div>

      {/* Catalog Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Weights &amp; Prices</th>
                <th className="py-3 px-4">In-Stock Toggle</th>
                <th className="py-3 px-4">Photo Cake?</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((cake: any) => {
                const isActive = cake.isActive !== false;
                return (
                  <tr key={cake.id} className="hover:bg-slate-50/60 transition-colors">
                    {/* Name & Thumb */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                          <Image
                            src={cake.imageUrl}
                            alt={cake.name}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{cake.name}</p>
                          <p className="text-[11px] text-slate-500 line-clamp-1">
                            {cake.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4">
                      <span className="bg-bakery-50 text-bakery-800 border border-bakery-200 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase">
                        {cake.category}
                      </span>
                    </td>

                    {/* Variants */}
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {cake.variants.map((v: any) => (
                          <span
                            key={v.id}
                            className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded text-[11px] font-semibold"
                          >
                            {v.weightLabel}: <strong>{formatPrice(v.price)}</strong>
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Tactile iOS Switch Toggle */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleStock(cake)}
                          className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors focus:outline-none ${
                            isActive ? 'bg-emerald-500' : 'bg-slate-300'
                          }`}
                          title="Toggle In-Stock / Out-of-Stock"
                        >
                          <motion.div
                            layout
                            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                            className={`bg-white w-4 h-4 rounded-full shadow-md ${
                              isActive ? 'ml-auto' : ''
                            }`}
                          />
                        </button>
                        <span
                          className={`text-[11px] font-bold ${
                            isActive ? 'text-emerald-700' : 'text-slate-400'
                          }`}
                        >
                          {isActive ? 'In Stock' : 'Sold Out'}
                        </span>
                      </div>
                    </td>

                    {/* Photo Cake */}
                    <td className="py-3 px-4">
                      {cake.isPhotoCake ? (
                        <span className="text-emerald-700 font-semibold flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Enabled</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Disabled</span>
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(cake)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-bakery-600 hover:bg-slate-100"
                          title="Edit product and prices"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(cake.id)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-red-600 hover:bg-red-50"
                          title="Delete product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {(isAddModalOpen || editingProduct) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 font-serif">
                {editingProduct ? 'Edit Product Details & Prices' : 'Add New Pure Veg Product'}
              </h3>
              <button
                onClick={() => {
                  setIsAddModalOpen(false);
                  setEditingProduct(null);
                }}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Belgian Truffle Cake, Pineapple Pastry, Veg Paneer Patties"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-bakery-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white font-medium"
                  >
                    <option value="bestseller">Bestseller</option>
                    <option value="birthday">Birthday Cake</option>
                    <option value="anniversary">Anniversary Cake</option>
                    <option value="wedding">Wedding Cake</option>
                    <option value="bento">Bento Mini Cake</option>
                    <option value="cheesecake">Cheesecake</option>
                    <option value="photo-cake">Edible Photo Cake</option>
                    <option value="pastry">Pastry</option>
                    <option value="patties">Patties &amp; Savoury Puffs</option>
                    <option value="cupcake">Cupcakes</option>
                    <option value="jar">Jar Cakes</option>
                    <option value="brownies">Brownies &amp; Cookies</option>
                    <option value="hamper">Gift Hampers</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Photo Cake Feature
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsPhotoCake(!isPhotoCake)}
                    className={`w-full py-2 px-3 rounded-xl border text-xs font-bold text-center transition-colors ${
                      isPhotoCake
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                        : 'bg-slate-100 border-slate-200 text-slate-600'
                    }`}
                  >
                    {isPhotoCake ? '✓ Photo Print Allowed' : 'Standard Product'}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Product Image (Upload from Device or Paste URL) *
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-bakery-50 hover:bg-bakery-100 border border-bakery-200 text-bakery-700 text-[11px] font-bold cursor-pointer transition">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload from Device'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={handleLocalImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  {imageUrl && (
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                      <Image
                        src={imageUrl}
                        alt="Product preview"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  )}
                  <input
                    type="text"
                    required
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/... or /uploads/..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-bakery-500 focus:outline-none"
                  />
                </div>

                {uploadError && (
                  <p className="text-[11px] font-medium text-red-600">{uploadError}</p>
                )}
              </div>

              {/* Extra Gallery Photos for Slide Carousel */}
              <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-700">
                    Additional Gallery Photos ({galleryImages.length})
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer transition">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingGallery ? 'Uploading...' : 'Add Multiple Photos'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={handleGalleryFilesUpload}
                      disabled={uploadingGallery}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddGalleryUrl();
                      }
                    }}
                    placeholder="Or paste extra photo URL & press Add"
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs focus:ring-2 focus:ring-bakery-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryUrl}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold shrink-0"
                  >
                    Add
                  </button>
                </div>

                {galleryImages.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {galleryImages.map((url, idx) => (
                      <div key={idx} className="relative w-14 h-14 rounded-xl overflow-hidden border border-slate-200 bg-white group">
                        <Image src={url} alt={`Gallery ${idx + 1}`} fill className="object-cover" unoptimized />
                        <button
                          type="button"
                          onClick={() => setGalleryImages((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-0.5 right-0.5 bg-black/70 hover:bg-red-600 text-white rounded-full p-0.5"
                          aria-label="Remove gallery photo"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ingredients, flavour profile, sponge details..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-bakery-500 focus:outline-none"
                />
              </div>

              {/* Ingredients & Items Used */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-[11px] font-bold text-slate-800 block">
                      Ingredients &amp; Items Used
                    </label>
                    <p className="text-[10px] text-slate-500">
                      Used to power &ldquo;Similar Cakes&rdquo; recommendations on product pages
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-bakery-100 text-bakery-700 text-[10px] font-bold">
                    {selectedIngredients.length} selected
                  </span>
                </div>

                {/* Custom Ingredient Input */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={customIngredient}
                    onChange={(e) => setCustomIngredient(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomIngredient();
                      }
                    }}
                    placeholder="Add custom ingredient (e.g. Lotus Biscoff, Pistachio)..."
                    className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-bakery-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomIngredient}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add
                  </button>
                </div>

                {/* Selected Custom Ingredients (not in preset list) */}
                {selectedIngredients.some(
                  (name) => !BAKERY_INGREDIENTS.some((b) => b.name === name)
                ) && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedIngredients
                      .filter((name) => !BAKERY_INGREDIENTS.some((b) => b.name === name))
                      .map((custom) => (
                        <button
                          key={custom}
                          type="button"
                          onClick={() => toggleIngredient(custom)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-bakery-600 text-white text-[11px] font-semibold"
                        >
                          <span>{custom}</span>
                          <X className="w-3 h-3" />
                        </button>
                      ))}
                  </div>
                )}

                {/* Categorized Bakery Ingredients */}
                <div className="max-h-52 overflow-y-auto space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  {INGREDIENT_CATEGORIES.map((cat) => {
                    const items = BAKERY_INGREDIENTS.filter((i) => i.category === cat);
                    return (
                      <div key={cat} className="space-y-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          {cat}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {items.map((ing) => {
                            const active = selectedIngredients.includes(ing.name);
                            return (
                              <button
                                key={ing.name}
                                type="button"
                                onClick={() => toggleIngredient(ing.name)}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
                                  active
                                    ? 'bg-bakery-600 text-white border-bakery-600 shadow-xs'
                                    : 'bg-white text-slate-700 border-slate-200 hover:border-bakery-400'
                                }`}
                              >
                                {ing.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Weight Variants & Prices */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-800">
                    Weight Sizes &amp; Prices (₹)
                  </label>
                  <button
                    type="button"
                    onClick={handleAddVariantRow}
                    className="text-[11px] text-bakery-600 font-bold hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Size</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {variants.map((v, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={v.weightLabel}
                        onChange={(e) => {
                          const val = e.target.value;
                          setVariants((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, weightLabel: val } : item))
                          );
                        }}
                        placeholder="e.g. 500g"
                        className="w-28 px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
                      />
                      <input
                        type="number"
                        value={v.price}
                        onChange={(e) => handleVariantPriceChange(idx, Number(e.target.value))}
                        placeholder="Price in ₹"
                        className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
                      />
                      {variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveVariantRow(idx)}
                          className="p-1.5 text-slate-400 hover:text-red-500"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {saveError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {saveError}
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setEditingProduct(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-bakery-600 hover:bg-bakery-700 disabled:opacity-50 text-white px-5 py-2 rounded-xl text-xs font-bold"
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
