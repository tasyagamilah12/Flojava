'use client';

import React, { useState, useCallback } from 'react';
import { AdminGuard } from '@/components/layout/AdminGuard';
import { useAdminStore } from '@/stores/useAdminStore';
import { CategoryRecord } from '@/types/admin';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';
import {
  Tags,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
} from 'lucide-react';

function AdminCategoriesContent() {
  const categories = useAdminStore((s) => s.categories);
  const addCategory = useAdminStore((s) => s.addCategory);
  const renameCategory = useAdminStore((s) => s.renameCategory);
  const removeCategory = useAdminStore((s) => s.removeCategory);

  const [newName, setNewName] = useState('');
  const [addError, setAddError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [deleteBlockedId, setDeleteBlockedId] = useState<string | null>(null);

  const handleAddSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const res = addCategory(newName);
      if (res.ok) {
        setNewName('');
        setAddError(null);
      } else {
        setAddError(res.error ?? 'Gagal menambahkan kategori.');
      }
    },
    [addCategory, newName]
  );

  const handleStartEdit = useCallback((cat: CategoryRecord) => {
    setEditingId(cat.id);
    setEditingName(cat.name);
    setEditError(null);
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingId(null);
    setEditingName('');
    setEditError(null);
  }, []);

  const handleSaveEdit = useCallback(
    (id: string) => {
      const res = renameCategory(id, editingName);
      if (res.ok) {
        setEditingId(null);
        setEditingName('');
        setEditError(null);
      } else {
        setEditError(res.error ?? 'Gagal memperbarui nama kategori.');
      }
    },
    [renameCategory, editingName]
  );

  const handleDelete = useCallback(
    (cat: CategoryRecord) => {
      if (cat.productCount > 0) {
        setDeleteBlockedId(cat.id);
      }
      const res = removeCategory(cat.id);
      if (res.ok && deleteBlockedId === cat.id) {
        setDeleteBlockedId(null);
      }
    },
    [removeCategory, deleteBlockedId]
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="border-b border-border pb-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-cream border border-border px-3 py-1 text-xs font-semibold text-secondary mb-1.5">
          <Tags className="h-3.5 w-3.5 text-caramel" aria-hidden="true" />
          <span>Taksonomi Katalog Komoditas (F-58)</span>
        </div>
        <h1 className="font-serif text-3xl font-bold text-primary sm:text-4xl">
          Manajemen Kategori
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-text-dark/70">
          Tambah kategori baru, ubah nama kategori aktif, atau hapus kategori yang belum memiliki produk.
        </p>
      </div>

      {/* Add Category Form */}
      <form
        onSubmit={handleAddSubmit}
        className="rounded-2xl border border-border bg-white p-5 shadow-sm space-y-3"
        noValidate
      >
        <label htmlFor="new-category-input" className="block text-xs font-bold text-primary">
          Tambah Kategori Baru
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="new-category-input"
            type="text"
            value={newName}
            onChange={(e) => {
              setNewName(e.target.value);
              if (addError) setAddError(null);
            }}
            placeholder="Contoh: Teh Nusantara atau Madu Hutan"
            className={cn(
              'flex-1 rounded-xl border bg-white px-4 py-2.5 text-sm text-text-dark focus:outline-none focus:ring-1',
              addError
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500'
                : 'border-border focus:border-primary focus:ring-primary'
            )}
          />
          <Button type="submit" variant="primary" size="md" leftIcon={<Plus className="h-4 w-4" />}>
            Tambah Kategori
          </Button>
        </div>
        {addError && <p className="text-xs text-rose-600 font-medium">{addError}</p>}
      </form>

      {/* Category List */}
      <div className="rounded-3xl border border-border bg-white shadow-sm overflow-hidden">
        <div className="border-b border-border bg-cream/40 px-6 py-4 flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold text-primary">
            Daftar Kategori ({categories.length})
          </h2>
          <span className="text-xs text-muted">
            Kategori dengan produk aktif dilindungi dari penghapusan
          </span>
        </div>

        <ul className="divide-y divide-border/60">
          {categories.map((cat) => {
            const isEditing = editingId === cat.id;
            const hasProducts = cat.productCount > 0;
            const showBlockedNote = deleteBlockedId === cat.id && hasProducts;

            return (
              <li key={cat.id} className="p-5 sm:px-6 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {isEditing ? (
                    <div className="flex-1 flex flex-wrap items-center gap-2 min-w-0">
                      <input
                        type="text"
                        aria-label={`Ubah nama kategori ${cat.name}`}
                        value={editingName}
                        onChange={(e) => {
                          setEditingName(e.target.value);
                          if (editError) setEditError(null);
                        }}
                        className="flex-1 min-w-[180px] rounded-xl border border-primary bg-white px-3 py-1.5 text-sm text-text-dark focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleSaveEdit(cat.id)}
                        leftIcon={<Check className="h-3.5 w-3.5" />}
                      >
                        Simpan
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCancelEdit}
                        leftIcon={<X className="h-3.5 w-3.5" />}
                      >
                        Batal
                      </Button>
                    </div>
                  ) : (
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-serif text-lg font-bold text-primary">
                          {cat.name}
                        </span>
                        <Badge variant={hasProducts ? 'default' : 'muted'} size="xs">
                          {cat.productCount} produk
                        </Badge>
                      </div>
                      <span className="font-mono text-[11px] text-muted block mt-0.5">
                        slug: /{cat.slug}
                      </span>
                    </div>
                  )}

                  {!isEditing && (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleStartEdit(cat)}
                        leftIcon={<Pencil className="h-3.5 w-3.5" />}
                      >
                        Ubah Nama
                      </Button>
                      <Button
                        variant={hasProducts ? 'outline' : 'danger'}
                        size="sm"
                        onClick={() => handleDelete(cat)}
                        aria-label={`Hapus kategori ${cat.name}`}
                        leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                      >
                        Hapus
                      </Button>
                    </div>
                  )}
                </div>

                {isEditing && editError && (
                  <p className="text-xs text-rose-600 font-medium">{editError}</p>
                )}

                {showBlockedNote && (
                  <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                    Kategori <strong>{cat.name}</strong> tidak dapat dihapus karena masih menampung{' '}
                    <strong>{cat.productCount} produk</strong> aktif di katalog. Pindahkan atau hapus produk terlebih dahulu.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default function AdminCategoriesPage() {
  return (
    <AdminGuard>
      <AdminCategoriesContent />
    </AdminGuard>
  );
}
