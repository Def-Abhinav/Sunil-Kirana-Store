import React, { useEffect, useState } from "react";
import {
  getAllCategoriesAdmin,
  createCategory,
  updateCategory,
  deleteCategory,
  toggleCategoryStatus,
} from "../../services/categoryService";
import { Category, CategoryFormData } from "../../types";
import { ImageUploadZone } from "../../components/admin/ImageUploadZone";
import { ConfirmModal } from "../../components/admin/ConfirmModal";
import {
  FolderTree,
  PlusCircle,
  Edit,
  Trash2,
  CheckCircle2,
  EyeOff,
  AlertCircle,
  Loader2,
  RefreshCw,
  X,
  Wheat,
  CircleDot,
  Flame,
  Sparkles,
  Cookie,
  Coffee,
  Utensils,
  CupSoda,
  Milk,
  Soup,
  HeartPulse,
  SprayCan,
  Home,
  Sparkle,
  Baby,
} from "lucide-react";
import { FALLBACK_PRODUCT_IMAGE } from "../../services/storageService";

export const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal / Drawer state for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form fields
  const [formName, setFormName] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formIcon, setFormIcon] = useState("Wheat");
  const [formSortOrder, setFormSortOrder] = useState(0);
  const [formIsActive, setFormIsActive] = useState(true);
  const [formImageFile, setFormImageFile] = useState<File | null>(null);

  // Delete modal state
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const availableIcons = [
    "Wheat",
    "CircleDot",
    "Flame",
    "Sparkles",
    "Cookie",
    "Coffee",
    "Utensils",
    "CupSoda",
    "Milk",
    "Soup",
    "HeartPulse",
    "SprayCan",
    "Home",
    "Sparkle",
    "Baby",
  ];

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllCategoriesAdmin();
      setCategories(data);
    } catch (err: any) {
      console.error("Error loading categories:", err);
      setError(err.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormName("");
    setFormSlug("");
    setFormDesc("");
    setFormIcon("Wheat");
    setFormSortOrder(categories.length + 1);
    setFormIsActive(true);
    setFormImageFile(null);
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setFormName(cat.name);
    setFormSlug(cat.slug);
    setFormDesc(cat.description || "");
    setFormIcon(cat.iconName || "Wheat");
    setFormSortOrder(cat.sortOrder || 0);
    setFormIsActive(cat.isActive !== false);
    setFormImageFile(null);
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!formName.trim()) {
      setModalError("Category name is required.");
      return;
    }

    setIsSaving(true);
    try {
      const payload: CategoryFormData = {
        name: formName.trim(),
        slug: formSlug.trim() || undefined,
        description: formDesc.trim() || undefined,
        iconName: formIcon,
        sortOrder: Number(formSortOrder) || 0,
        isActive: formIsActive,
        imageFile: formImageFile,
        currentImagePath: editingCategory?.imagePath,
      };

      if (editingCategory) {
        await updateCategory(editingCategory.id, payload);
      } else {
        await createCategory(payload);
      }

      setIsModalOpen(false);
      await fetchCategories();
    } catch (err: any) {
      console.error("Error saving category:", err);
      setModalError(err.message || "Failed to save category.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (cat: Category) => {
    const newStatus = !cat.isActive;
    try {
      await toggleCategoryStatus(cat.id, newStatus);
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, isActive: newStatus } : c))
      );
    } catch (err: any) {
      alert(`Could not toggle category status: ${err.message}`);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!categoryToDelete) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      await deleteCategory(categoryToDelete.id);
      setCategories((prev) => prev.filter((c) => c.id !== categoryToDelete.id));
      setCategoryToDelete(null);
    } catch (err: any) {
      setDeleteError(err.message || "Failed to delete category.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-line">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
            Store Departments ({categories.length})
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-charcoal-900 mt-1 tracking-tight">
            Manage Categories
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-700 mt-1">
            Organize aisles, icons, images, and sort ordering for product discovery.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchCategories}
            disabled={loading}
            className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-white hover:bg-cream-50 text-charcoal-900 border border-line text-xs font-semibold transition-colors shadow-nav-btn disabled:opacity-50"
            title="Refresh categories"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-forest-700" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-xs sm:text-sm font-semibold shadow-soft-sm transition-colors"
          >
            <PlusCircle className="w-4 h-4 text-mango-400" />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      {/* Global Error Banner */}
      {error && (
        <div className="bg-tomato-50 border border-tomato-200 rounded-2xl p-4 text-xs sm:text-sm text-tomato-600 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-tomato-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <strong className="block font-bold">Category Data Warning</strong>
            <span>{error}</span>
          </div>
          <button onClick={fetchCategories} className="text-xs font-bold underline text-tomato-700">
            Retry
          </button>
        </div>
      )}

      {/* Categories Grid Display */}
      {loading ? (
        <div className="p-16 text-center text-charcoal-700 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-forest-700" />
          <span className="text-sm font-bold text-forest-950">Loading category aisles...</span>
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-forest-800/15">
          <FolderTree className="w-12 h-12 mx-auto text-forest-400 mb-3 opacity-50" />
          <h3 className="text-base font-bold text-forest-950">No categories created yet</h3>
          <p className="text-xs text-charcoal-700/80 mt-1 max-w-sm mx-auto">
            Create your first department aisle (such as Rice, Atta & Grains or Spices) to start organizing products.
          </p>
          <button
            onClick={openCreateModal}
            className="mt-4 px-4 py-2 rounded-xl bg-forest-800 text-white text-xs font-bold"
          >
            + Create Category
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-3xl border border-forest-800/15 p-5 shadow-soft-sm hover:shadow-card-hover transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="relative w-full h-32 rounded-2xl overflow-hidden bg-cream-100 mb-3 border border-forest-800/10">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                  />
                  <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-xl bg-white/95 text-charcoal-900 border border-line backdrop-blur-sm text-[11px] font-bold shadow-soft-sm">
                    Sort: #{cat.sortOrder}
                  </div>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-forest-950 text-base leading-snug">
                      {cat.name}
                    </h3>
                    <span className="text-[11px] font-mono text-charcoal-700/70 block mt-0.5">
                      /{cat.slug}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-forest-50 text-forest-800 border border-forest-800/10 flex-shrink-0">
                    {cat.itemCount ?? 0} Items
                  </span>
                </div>

                <p className="text-xs text-charcoal-700 mt-2 line-clamp-2 leading-relaxed">
                  {cat.description || "No description provided."}
                </p>
              </div>

              {/* Status & Actions */}
              <div className="mt-5 pt-3 border-t border-forest-800/10 flex items-center justify-between">
                <button
                  onClick={() => handleToggleStatus(cat)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all ${
                    cat.isActive
                      ? "bg-forest-100 text-fresh border border-forest-300 hover:bg-forest-200"
                      : "bg-mango-100 text-mango-800 border border-mango-300 hover:bg-mango-200"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      cat.isActive ? "bg-fresh" : "bg-mango-600"
                    }`}
                  ></span>
                  <span>{cat.isActive ? "Active" : "Inactive"}</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEditModal(cat)}
                    className="p-2 rounded-xl bg-white hover:bg-forest-50 text-forest-900 border border-line shadow-soft-sm transition-colors"
                    title={`Edit ${cat.name}`}
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      setDeleteError(null);
                      setCategoryToDelete(cat);
                    }}
                    className="p-2 rounded-xl bg-white hover:bg-tomato-50 text-tomato-500 border border-tomato-200 shadow-soft-sm transition-colors"
                    title={`Delete ${cat.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Category Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-soft"
          onClick={() => !isSaving && setIsModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-soft-lg border border-line max-h-[90vh] overflow-y-auto space-y-4 animate-scale-soft"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-forest-800/10">
              <h2 className="text-lg font-black text-forest-950">
                {editingCategory ? `Edit Category: ${editingCategory.name}` : "Create Department Category"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-charcoal-700 hover:text-charcoal-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="bg-tomato-50 border border-tomato-200 rounded-xl p-3 text-xs text-tomato-600 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-tomato-500" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1">
                  Category Name <span className="text-tomato-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rice, Atta & Grains"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1">
                  URL Slug (Optional, auto-generated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. rice-atta-grains"
                  value={formSlug}
                  onChange={(e) => setFormSlug(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Department summary for customers..."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-forest-800/20 focus:border-forest-600 focus:ring-2 focus:ring-forest-600/20 text-sm font-medium resize-y"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1">
                    Display Icon
                  </label>
                  <select
                    value={formIcon}
                    onChange={(e) => setFormIcon(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-forest-800/20 text-sm font-semibold"
                  >
                    {availableIcons.map((ico) => (
                      <option key={ico} value={ico}>
                        {ico}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formSortOrder}
                    onChange={(e) => setFormSortOrder(parseInt(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-forest-800/20 text-sm font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-forest-950 mb-1">
                  Category Image
                </label>
                <ImageUploadZone
                  currentImageUrl={editingCategory?.image}
                  onFileSelect={(file) => setFormImageFile(file)}
                  disabled={isSaving}
                />
              </div>

              <label className="flex items-center justify-between p-3 rounded-2xl bg-cream-50/60 border border-forest-800/10 cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-forest-950 block">Active Status</span>
                  <span className="text-[11px] text-charcoal-700 block">
                    Show in public aisle navigation and homepage department cards
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="w-5 h-5 rounded text-forest-800 focus:ring-forest-600 accent-forest-800 cursor-pointer"
                />
              </label>

              <div className="pt-3 border-t border-forest-800/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-charcoal-700 hover:bg-cream-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-white font-bold text-xs shadow-soft disabled:opacity-50"
                >
                  {isSaving ? "Saving..." : editingCategory ? "Update Category" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal with Reference Safety Check */}
      {categoryToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-soft"
          onClick={() => !isDeleting && setCategoryToDelete(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-soft-lg border border-line space-y-4 animate-scale-soft"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-tomato-50 text-tomato-500 flex items-center justify-center border border-tomato-200">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-forest-950">
                  Delete Category: {categoryToDelete.name}?
                </h3>
                <span className="text-xs text-charcoal-700 font-medium">
                  {categoryToDelete.itemCount ?? 0} product(s) linked to this aisle
                </span>
              </div>
            </div>

            {/* Error if items exist */}
            {categoryToDelete.itemCount && categoryToDelete.itemCount > 0 ? (
              <div className="bg-mango-50 border border-mango-300 rounded-2xl p-4 text-xs text-forest-950 space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-mango-800">
                  <AlertCircle className="w-4 h-4 text-mango-600 flex-shrink-0" />
                  <span>Category Has Assigned Products</span>
                </div>
                <p className="leading-relaxed">
                  Cannot delete this category because <strong>{categoryToDelete.itemCount} product(s)</strong> are currently assigned to it.
                </p>
                <p className="leading-relaxed text-[11px] text-charcoal-700">
                  To prevent orphan products, please edit those products first and reassign them to another category before deleting this aisle.
                </p>
              </div>
            ) : (
              <p className="text-xs text-charcoal-700 leading-relaxed">
                Are you sure you want to delete this category? This action cannot be undone.
              </p>
            )}

            {deleteError && (
              <div className="bg-tomato-50 border border-tomato-200 rounded-xl p-3 text-xs text-tomato-600 font-medium">
                {deleteError}
              </div>
            )}

            <div className="pt-3 border-t border-forest-800/10 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setCategoryToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-charcoal-700 hover:bg-cream-100"
              >
                Close
              </button>
              {(!categoryToDelete.itemCount || categoryToDelete.itemCount === 0) && (
                <button
                  type="button"
                  onClick={handleDeleteConfirm}
                  disabled={isDeleting}
                  className="px-4 py-2 rounded-xl bg-tomato-500 hover:bg-tomato-600 text-white font-bold text-xs shadow-soft-sm disabled:opacity-50"
                >
                  {isDeleting ? "Deleting..." : "Confirm Delete"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
