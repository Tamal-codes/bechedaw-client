"use client";

import {
  AlertTriangle,
  Pencil,
  Plus,
  RefreshCw,
  Tags,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import DataTable, {
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import DemoDataNotice from "@/components/dashboard/DemoDataNotice";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import { TextAreaField, TextField } from "@/components/dashboard/FormField";
import ImageUploadField from "@/components/dashboard/ImageUploadField";
import ListingThumb from "@/components/dashboard/ListingThumb";
import Modal from "@/components/dashboard/Modal";
import PageHeader from "@/components/dashboard/PageHeader";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
  subtleButtonClass,
} from "@/components/dashboard/styles";
import { CategoryStatusBadge } from "@/components/dashboard/admin/AdminBadges";
import {
  createAdminCategory,
  deleteAdminCategory,
  getAdminCategories,
  updateAdminCategory,
} from "@/lib/services/admin";
import { cn, formatDate } from "@/lib/format";
import type { AdminCategory } from "@/lib/types/admin";

type CategoryForm = {
  name: string;
  description: string;
  image: string;
  isActive: boolean;
};

type CategoryFormErrors = {
  name?: string;
  description?: string;
};

type CategoriesResult = {
  key: string;
  data: AdminCategory[];
  isMock: boolean;
};

const EMPTY_FORM: CategoryForm = {
  name: "",
  description: "",
  image: "",
  isActive: true,
};

export default function AdminCategoriesView() {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<CategoriesResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [form, setForm] = useState<CategoryForm>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<CategoryFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null);
  const [blockedCategory, setBlockedCategory] = useState<AdminCategory | null>(
    null,
  );

  const requestKey = `admin-categories-${reloadKey}`;
  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  useEffect(() => {
    let cancelled = false;

    getAdminCategories()
      .then((response) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          data: response.data,
          isMock: response.isMock,
        });
        setError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setError({
          key: requestKey,
          message:
            caught instanceof Error && caught.message
              ? caught.message
              : "We couldn't load categories right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const categories = current?.data ?? [];

  function refresh() {
    setReloadKey((value) => value + 1);
  }

  function retry() {
    setError(null);
    refresh();
  }

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setFormOpen(true);
  }

  function openEdit(category: AdminCategory) {
    setEditing(category);
    setForm({
      name: category.name,
      description: category.description,
      image: category.image ?? "",
      isActive: category.isActive,
    });
    setFormErrors({});
    setFormOpen(true);
  }

  function closeForm() {
    if (saving || uploading) return;
    setFormOpen(false);
    setEditing(null);
    setFormErrors({});
  }

  async function handleSave() {
    const name = form.name.trim();
    const description = form.description.trim();
    const nextErrors: CategoryFormErrors = {};

    if (!name) nextErrors.name = "Give the category a clear name.";
    if (!description) {
      nextErrors.description =
        "Add a short description so buyers know what belongs here.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name,
        description,
        image: form.image.trim() || null,
        isActive: form.isActive,
      };

      if (editing) {
        await updateAdminCategory(editing.id, payload);
        toast.success(`“${name}” has been updated.`);
      } else {
        await createAdminCategory(payload);
        toast.success(`“${name}” has been created.`);
      }

      setFormOpen(false);
      setEditing(null);
      setFormErrors({});
      refresh();
    } catch (caught) {
      toast.error(
        caught instanceof Error && caught.message
          ? caught.message
          : "We couldn't save that category. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  function requestDelete(category: AdminCategory) {
    if (category.listingCount > 0) {
      setBlockedCategory(category);
      return;
    }
    setDeleteTarget(category);
  }

  async function runDelete() {
    if (!deleteTarget) return;
    await deleteAdminCategory(deleteTarget.id);
    toast.success(`“${deleteTarget.name}” has been deleted.`);
    refresh();
  }

  const columns: DataTableColumn<AdminCategory>[] = [
    {
      key: "category",
      header: "Category",
      mobile: "primary",
      cell: (category) => (
        <div className="flex items-center gap-3">
          <ListingThumb
            image={category.image}
            title={category.name}
            className="size-12 rounded-xl"
          />
          <div className="min-w-0">
            <p className="line-clamp-1 text-sm font-semibold text-ink">
              {category.name}
            </p>
            <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
              {category.description || "No description yet."}
            </p>
            <p className="mt-1 text-[11px] text-slate-400 lg:hidden">
              Created {formatDate(category.createdAt)}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "listings",
      header: "Listings",
      mobileLabel: "Listings",
      cell: (category) => (
        <span className="text-sm font-semibold text-ink">
          {category.listingCount.toLocaleString("en-US")}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      mobileLabel: "Status",
      cell: (category) => (
        <CategoryStatusBadge active={category.isActive} />
      ),
    },
    {
      key: "created",
      header: "Created",
      mobile: "hidden",
      cell: (category) => (
        <span className="whitespace-nowrap text-xs text-slate-500">
          {formatDate(category.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      mobile: "full",
      className: "text-right",
      headerClassName: "text-right",
      cell: (category) => (
        <div className="flex flex-wrap gap-2 lg:justify-end">
          <button
            type="button"
            onClick={() => openEdit(category)}
            className={cn(subtleButtonClass, "w-full lg:w-auto")}
          >
            <Pencil className="size-3.5" aria-hidden="true" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => requestDelete(category)}
            className={cn(subtleButtonClass, "w-full lg:w-auto")}
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Marketplace structure"
        title="Categories"
        description="Organize the categories buyers browse so every listing is easy to find."
        action={
          <>
            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              className={secondaryButtonClass}
            >
              <RefreshCw
                className={cn("size-4", loading && "animate-spin")}
                aria-hidden="true"
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={openCreate}
              className={primaryButtonClass}
            >
              <Plus className="size-4" aria-hidden="true" />
              New category
            </button>
          </>
        }
      />

      {errorMessage ? (
        <ErrorState
          title="We couldn't load categories"
          message={errorMessage}
          onRetry={retry}
        />
      ) : (
        <>
          <DemoDataNotice
            show={Boolean(current?.isMock)}
            message="Preview data — the admin categories API isn't connected yet, so this list uses sample categories from src/lib/mock. Create, edit and delete actions work on the sample set."
          />

          <DataTable<AdminCategory>
            columns={columns}
            rows={categories}
            getRowKey={(category) => category.id}
            loading={loading}
            skeletonRows={5}
            emptyState={
              <EmptyState
                icon={Tags}
                title="No categories yet"
                description="Create your first category so sellers know where to place their listings."
                action={
                  <button
                    type="button"
                    onClick={openCreate}
                    className={primaryButtonClass}
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    New category
                  </button>
                }
              />
            }
            footer={
              !loading && current ? (
                <p className="text-xs text-slate-500">
                  Showing {categories.length}{" "}
                  {categories.length === 1 ? "category" : "categories"} ·{" "}
                  {categories.reduce(
                    (total, category) => total + category.listingCount,
                    0,
                  )}{" "}
                  listings assigned
                </p>
              ) : undefined
            }
          />

          <p
            className={cn(
              panelClass,
              "px-4 py-3 text-[11px] leading-relaxed text-slate-400 sm:px-5",
            )}
          >
            Categories with listings can&apos;t be deleted. Reassign those
            listings to another category first, or edit the category instead.
          </p>
        </>
      )}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editing ? `Edit ${editing.name}` : "New category"}
        description={
          editing
            ? "Update how this category appears to sellers and buyers."
            : "Create a category for sellers to place their listings in."
        }
        closeOnBackdrop={!saving && !uploading}
        hideCloseButton={saving || uploading}
        footer={
          <>
            <button
              type="button"
              onClick={closeForm}
              disabled={saving || uploading}
              className={cn(secondaryButtonClass, "w-full sm:w-auto")}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || uploading}
              className={cn(primaryButtonClass, "w-full sm:w-auto")}
            >
              {saving
                ? "Saving…"
                : editing
                  ? "Save changes"
                  : "Create category"}
            </button>
          </>
        }
      >
        <div className="space-y-5">
          <TextField
            id="category-name"
            label="Name"
            required
            value={form.name}
            onChange={(event) => {
              setForm((value) => ({ ...value, name: event.target.value }));
              if (formErrors.name) {
                setFormErrors((value) => ({ ...value, name: undefined }));
              }
            }}
            error={formErrors.name}
            placeholder="For example: Musical Instruments"
          />

          <TextAreaField
            id="category-description"
            label="Description"
            required
            rows={3}
            value={form.description}
            onChange={(event) => {
              setForm((value) => ({
                ...value,
                description: event.target.value,
              }));
              if (formErrors.description) {
                setFormErrors((value) => ({
                  ...value,
                  description: undefined,
                }));
              }
            }}
            error={formErrors.description}
            placeholder="A short line explaining what buyers will find in this category."
            hint="Keep it concise — this appears under the category name."
          />

          <ImageUploadField
            id="category-image"
            label="Category image"
            required={false}
            uploadTitle="Upload a category image"
            value={form.image || null}
            onChange={(url) =>
              setForm((value) => ({ ...value, image: url }))
            }
            onUploadingChange={setUploading}
            hint="Upload a cover image for the category. JPG, PNG or WebP up to 5 MB."
          />

          <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-ink">Active</p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                Inactive categories stay hidden from the marketplace browse
                filters.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={form.isActive}
              aria-label="Toggle category active"
              onClick={() =>
                setForm((value) => ({ ...value, isActive: !value.isActive }))
              }
              className={cn(
                "relative h-6 w-11 shrink-0 rounded-full transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100",
                form.isActive ? "bg-brand-600" : "bg-slate-300",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-0.5 size-5 rounded-full bg-white shadow transition",
                  form.isActive ? "left-5" : "left-0.5",
                )}
              />
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete “${deleteTarget?.name ?? "this category"}”?`}
        description="This permanently removes the category. It has no listings, so no items will be affected."
        confirmLabel="Delete category"
        variant="danger"
        onConfirm={runDelete}
      />

      <Modal
        open={Boolean(blockedCategory)}
        onClose={() => setBlockedCategory(null)}
        title="Can't delete this category"
        description="Categories with listings must be cleared before they can be removed."
        footer={
          <>
            <Link
              href="/dashboard/admin/listings"
              className={cn(secondaryButtonClass, "w-full sm:w-auto")}
            >
              Manage listings
            </Link>
            <button
              type="button"
              onClick={() => setBlockedCategory(null)}
              className={cn(primaryButtonClass, "w-full sm:w-auto")}
            >
              Got it
            </button>
          </>
        }
      >
        <div className="flex items-start gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-100">
            <AlertTriangle className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 text-sm leading-relaxed text-slate-600">
            <p>
              <span className="font-semibold text-ink">
                “{blockedCategory?.name}”
              </span>{" "}
              currently has{" "}
              <span className="font-semibold text-ink">
                {blockedCategory?.listingCount ?? 0}
              </span>{" "}
              {(blockedCategory?.listingCount ?? 0) === 1
                ? "listing"
                : "listings"}
              .
            </p>
            <p className="mt-2">
              Reassign those listings to another category or remove them first,
              then come back to delete this category.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
