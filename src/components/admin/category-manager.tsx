"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  AlertTriangle,
  Check,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { slugify } from "@/lib/validations";
import type { AdminCategory } from "@/lib/queries/admin";
import {
  createCategoryAction,
  deleteCategoryAction,
  reorderCategoriesAction,
  updateCategoryAction,
} from "@/actions/admin-categories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog";

export function CategoryManager({
  initialCategories,
  hasPositionColumn,
  schemaError,
}: {
  initialCategories: AdminCategory[];
  hasPositionColumn: boolean;
  schemaError: string | null;
}) {
  const [categories, setCategories] =
    React.useState<AdminCategory[]>(initialCategories);
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [slugTouched, setSlugTouched] = React.useState(false);
  const [creating, setCreating] = React.useState(false);

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editName, setEditName] = React.useState("");
  const [editSlug, setEditSlug] = React.useState("");
  const [editSlugManual, setEditSlugManual] = React.useState(false);
  const [savingEdit, setSavingEdit] = React.useState(false);
  const [reordering, setReordering] = React.useState(false);

  const [deleteTarget, setDeleteTarget] =
    React.useState<AdminCategory | null>(null);
  const [reassignTargetId, setReassignTargetId] = React.useState("");
  const [deleting, setDeleting] = React.useState(false);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    const res = await createCategoryAction({
      name,
      slug: slug || slugify(name),
    });
    setCreating(false);

    if (!res.ok || !res.data) {
      toast.error(res.error ?? "Failed to create category.");
      return;
    }

    setCategories((prev) => [
      ...prev,
      { ...res.data!, productCount: 0 },
    ]);
    setName("");
    setSlug("");
    setSlugTouched(false);
    toast.success(`Added category "${res.data.name}".`);
  };

  const startEdit = (cat: AdminCategory) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditSlug(cat.slug);
    setEditSlugManual(false);
  };

  const handleEditNameChange = (val: string) => {
    setEditName(val);
    if (!editSlugManual) {
      setEditSlug(slugify(val));
    }
  };

  const saveEdit = async (id: string) => {
    setSavingEdit(true);
    const cleanSlug = editSlug || slugify(editName);
    const res = await updateCategoryAction(id, {
      name: editName,
      slug: cleanSlug,
    });
    setSavingEdit(false);

    if (!res.ok) {
      toast.error(res.error ?? "Could not update category.");
      return;
    }

    setCategories((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, name: editName.trim(), slug: cleanSlug } : c
      )
    );
    setEditingId(null);
    toast.success("Category renamed and slug updated safely.");
  };

  const moveCategory = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;

    const previous = categories;
    const copy = [...categories];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const reindexed = copy.map((c, i) => ({ ...c, position: i }));

    setCategories(reindexed);
    setReordering(true);

    const res = await reorderCategoriesAction(reindexed.map((c) => c.id));
    setReordering(false);

    if (!res.ok) {
      setCategories(previous);
      toast.error(res.error ?? "Could not save category order.");
      return;
    }

    toast.success("Category order updated.");
  };

  const openDeleteDialog = (cat: AdminCategory) => {
    setDeleteTarget(cat);
    const firstOther = categories.find((c) => c.id !== cat.id);
    setReassignTargetId(firstOther?.id ?? "");
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const needsReassign = deleteTarget.productCount > 0;
    if (needsReassign && !reassignTargetId) {
      toast.error(
        "Create another category first so you can move these products safely."
      );
      return;
    }

    setDeleting(true);
    const res = await deleteCategoryAction(
      deleteTarget.id,
      needsReassign ? reassignTargetId : null
    );
    setDeleting(false);

    if (!res.ok) {
      toast.error(res.error ?? "Could not delete category.");
      return;
    }

    setCategories((prev) =>
      prev
        .filter((c) => c.id !== deleteTarget.id)
        .map((c) =>
          needsReassign && c.id === reassignTargetId
            ? { ...c, productCount: c.productCount + deleteTarget.productCount }
            : c
        )
    );
    toast.success(
      needsReassign
        ? `Moved ${deleteTarget.productCount} ${deleteTarget.productCount === 1 ? "product" : "products"} and deleted "${deleteTarget.name}".`
        : `Deleted "${deleteTarget.name}".`
    );
    setDeleteTarget(null);
  };

  const otherCategoriesForTarget = deleteTarget
    ? categories.filter((c) => c.id !== deleteTarget.id)
    : [];

  return (
    <div className="space-y-6">
      {schemaError && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
        >
          Could not load categories: {schemaError}
        </div>
      )}

      {!hasPositionColumn && !schemaError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Category ordering migration pending</p>
            <p className="mt-0.5 text-xs leading-relaxed">
              To save custom category order from the up/down buttons, run{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5">
                supabase/migrations/0002_category_position.sql
              </code>{" "}
              in your Supabase SQL Editor.
            </p>
          </div>
        </div>
      )}

      {/* Add category card */}
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-3xl border border-border-soft bg-white p-5 shadow-xs"
      >
        <h2 className="font-display text-2xl font-bold text-plum">
          Add Category
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cat-name">Category Name</Label>
            <Input
              id="cat-name"
              placeholder="e.g. Kurtis"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cat-slug">URL Slug</Label>
            <Input
              id="cat-slug"
              placeholder="kurtis"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              required
            />
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full sm:w-auto"
          disabled={creating}
        >
          <Plus className="h-4 w-4" />
          {creating ? "Saving…" : "Add Category"}
        </Button>
      </form>

      {/* Ordered category list */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Storefront Order ({categories.length})
          </h2>
          <p className="text-xs text-muted">
            Top category appears first on Collection &amp; Home
          </p>
        </div>

        {categories.length === 0 ? (
          <div className="rounded-3xl border border-border-soft bg-white p-8 text-center text-sm text-muted">
            No categories yet. Add your first category above.
          </div>
        ) : (
          <div className="space-y-2.5">
            {categories.map((cat, index) => {
              const isEditing = editingId === cat.id;

              return (
                <div
                  key={cat.id}
                  className="rounded-2xl border border-border-soft bg-white p-4 shadow-xs"
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <Label htmlFor={`edit-name-${cat.id}`}>Name</Label>
                        <Input
                          id={`edit-name-${cat.id}`}
                          value={editName}
                          onChange={(e) => handleEditNameChange(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor={`edit-slug-${cat.id}`}>
                          URL Slug (auto-updates from name)
                        </Label>
                        <Input
                          id={`edit-slug-${cat.id}`}
                          value={editSlug}
                          onChange={(e) => {
                            setEditSlugManual(true);
                            setEditSlug(slugify(e.target.value));
                          }}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => void saveEdit(cat.id)}
                          disabled={savingEdit}
                        >
                          <Check className="h-4 w-4" />
                          {savingEdit ? "Saving…" : "Save"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingId(null)}
                        >
                          <X className="h-4 w-4" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-lilac px-1.5 text-xs font-bold text-plum">
                            {index + 1}
                          </span>
                          <p className="truncate text-base font-semibold text-ink">
                            {cat.name}
                          </p>
                          <Badge variant="outline">
                            {cat.productCount}{" "}
                            {cat.productCount === 1 ? "product" : "products"}
                          </Badge>
                        </div>
                        <p className="mt-0.5 pl-8 truncate text-xs text-muted">
                          /collection?category={cat.slug}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          aria-label={`Move ${cat.name} up`}
                          disabled={index === 0 || reordering}
                          onClick={() => void moveCategory(index, -1)}
                          className="inline-flex h-11 w-10 items-center justify-center rounded-full text-plum disabled:opacity-30 hover:bg-lilac"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Move ${cat.name} down`}
                          disabled={
                            index === categories.length - 1 || reordering
                          }
                          onClick={() => void moveCategory(index, 1)}
                          className="inline-flex h-11 w-10 items-center justify-center rounded-full text-plum disabled:opacity-30 hover:bg-lilac"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Rename ${cat.name}`}
                          onClick={() => startEdit(cat)}
                          className="inline-flex h-11 w-10 items-center justify-center rounded-full text-plum hover:bg-lilac"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${cat.name}`}
                          onClick={() => openDeleteDialog(cat)}
                          className="inline-flex h-11 w-10 items-center justify-center rounded-full text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Empty category: standard delete confirm */}
      {deleteTarget && deleteTarget.productCount === 0 && (
        <ConfirmDeleteDialog
          open
          onOpenChange={(open) => !open && setDeleteTarget(null)}
          title="Delete category?"
          description={`Delete "${deleteTarget.name}"? It currently has 0 products.`}
          loading={deleting}
          onConfirm={confirmDelete}
        />
      )}

      {/* Non-empty category: require moving products first (never delete products) */}
      {deleteTarget && deleteTarget.productCount > 0 && (
        <Dialog
          open
          onOpenChange={(open) => !open && setDeleteTarget(null)}
        >
          <DialogContent>
            <DialogTitle>Move products before deleting</DialogTitle>
            <DialogDescription>
              &ldquo;{deleteTarget.name}&rdquo; still has{" "}
              <strong>
                {deleteTarget.productCount}{" "}
                {deleteTarget.productCount === 1 ? "product" : "products"}
              </strong>
              . Products will never be deleted—choose another category to move{" "}
              {deleteTarget.productCount === 1 ? "it" : "them"} into first.
            </DialogDescription>

            {otherCategoriesForTarget.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900">
                This is your only category. Create another category first before
                deleting &ldquo;{deleteTarget.name}&rdquo;.
              </div>
            ) : (
              <div className="mt-4 space-y-1.5">
                <Label htmlFor="reassign-cat">Move products to</Label>
                <select
                  id="reassign-cat"
                  value={reassignTargetId}
                  onChange={(e) => setReassignTargetId(e.target.value)}
                  className="flex min-h-11 w-full rounded-2xl border border-border-soft bg-white px-4 py-2.5 text-base text-ink focus:border-plum focus:outline-none"
                >
                  {otherCategoriesForTarget.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </Button>
              {otherCategoriesForTarget.length > 0 && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => void confirmDelete()}
                  disabled={deleting || !reassignTargetId}
                >
                  {deleting ? "Moving & deleting…" : "Move & Delete Category"}
                </Button>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
