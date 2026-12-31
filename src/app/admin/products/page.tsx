"use client";

import {
  Plus,
  MoreVertical,
  Edit2,
  Trash2,
  Filter,
  Package,
  Activity,
  Bell
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { ImageLightbox } from "@/components/common/ImageLightbox";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

import { Switch } from "@/components/ui/switch";

import { useCategoryStore } from "@/store/categoryStore";
import { useProductStore } from "@/store/productStore";
import { usePushStore } from "@/store/pushStore";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { MAX_DISCOUNT_PERCENT } from "@/constants/constants";
import { ROUTES } from "@/constants/routes";
import { AdminTable, Column } from "@/components/admin/AdminTable";
import { AdminFilterBar } from "@/components/admin/AdminFilterBar";
import { AdminFilterDropdown } from "@/components/admin/AdminFilterDropdown";
import { TablePagination } from "@/components/admin/TablePagination";

import { useTranslation } from "@/context/TranslationContext";
import { usePagination } from "@/hooks/usePagination";
import { Category } from "@/types";

function MobileEditField({ value, onSave }: { value: number; onSave: (v: string) => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);

  const commit = async () => {
    setEditing(false);
    if (parseFloat(draft) !== parseFloat(String(value))) {
      try { await onSave(draft); } catch { setDraft(String(value)); }
    }
  };

  if (editing) return (
    <input
      autoFocus type="number" value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => { if (e.key === "Enter") commit(); if (e.key === "Escape") { setDraft(String(value)); setEditing(false); } }}
      className="w-14 h-5 text-xs text-center border-b border-primary bg-transparent outline-none font-semibold"
    />
  );
  return (
    <button type="button" onClick={() => setEditing(true)} className="text-xs font-semibold hover:text-primary transition-colors">
      {value?.toLocaleString()}
    </button>
  );
}

const EditableCell = ({
  productId,
  field,
  initialValue,
  onSave,
  className,
  renderValue
}: {
  productId: string;
  field: string;
  initialValue: any;
  onSave: (id: string, field: string, value: any) => Promise<void>;
  className?: string;
  renderValue?: (value: any) => React.ReactNode;
}) => {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue);
  const [isLoading, setIsLoading] = useState(false);

  // Sync value with initialValue if it changes externally
  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const handleSave = async () => {
    if (parseFloat(value) === parseFloat(initialValue)) {
      setIsEditing(false);
      return;
    }
    setIsLoading(true);
    try {
      await onSave(productId, field, value);
      setIsEditing(false);
    } catch {
      setValue(initialValue);
    } finally {
      setIsLoading(false);
    }
  };

  if (isEditing) {
    return (
      <div className={cn("flex justify-end w-full", className)}>
        <Input
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSave();
            if (e.key === "Escape") {
              setValue(initialValue);
              setIsEditing(false);
            }
          }}
          autoFocus
          className="w-24 h-8 text-right bg-background border-primary/50"
          disabled={isLoading}
        />
      </div>
    );
  }

  return (
    <div
      data-no-row-click
      onClick={() => setIsEditing(true)}
      className={cn(
        "cursor-pointer relative",
        className
      )}
      title={t("admin.products.clickToEdit")}
    >
      <div className="inline-block border-b border-dashed border-muted-foreground/40 transition-colors hover:border-primary hover:text-primary">
        {renderValue ? renderValue(initialValue) : (field === 'price' ? `₹${initialValue.toLocaleString()}` : initialValue)}
      </div>
    </div>
  );
};

export default function AdminProducts() {
  const { t } = useTranslation();
  const router = useRouter();
  const { products, totalProducts, isLoading, fetchProducts, updateProductById, deleteProductById } = useProductStore();
  const { categories, fetchCategories } = useCategoryStore();
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebouncedValue(searchQuery);
  const [activeStatus, setActiveStatus] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");

  const {
    currentPage,
    pageSize,
    setCurrentPage,
    setPageSize,
    paginatedData: paginatedProducts,
    totalItems,
  } = usePagination({
    data: products,
    totalItems: totalProducts,
    isServerSide: true,
    dependencies: [debouncedQuery, selectedCategoryId, activeStatus],
  });

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchProducts(true, {
      page: currentPage,
      limit: pageSize,
      query: debouncedQuery,
      categoryId: selectedCategoryId,
      status: activeStatus,
    });
  }, [currentPage, pageSize, debouncedQuery, selectedCategoryId, activeStatus, fetchProducts]);

  const handleInlineUpdate = async (id: string, field: string, value: any) => {
    try {
      let payload: Record<string, any>;

      if (field === "finalPrice" || field === "discountPercent") {
        const product = products.find((p) => p.id === id);
        const currentPrice = product?.price || 0;
        const currentDiscount = product?.discount || 0;

        if (field === "finalPrice") {
          const newFinal = parseFloat(value) || 0;
          const discountPercent = currentPrice > 0 ? (currentDiscount / currentPrice) * 100 : 0;
          const newPrice = discountPercent > 0 ? newFinal / (1 - discountPercent / 100) : newFinal;
          payload = { price: newPrice, discount: newPrice - newFinal };
        } else {
          const newPercent = Math.min(Math.max(parseFloat(value) || 0, 0), MAX_DISCOUNT_PERCENT);
          const currentFinal = currentPrice - currentDiscount;
          const newPrice = newPercent > 0 ? currentFinal / (1 - newPercent / 100) : currentFinal;
          payload = { price: newPrice, discount: newPrice - currentFinal };
        }
      } else {
        const updatedValue = field === 'stock' ? parseFloat(value) : value;
        payload = { [field]: updatedValue };
      }

      await updateProductById(id, payload);
      toast.success(t("admin.products.messages.updateSuccess"));
    } catch (error) {
      toast.error(t("admin.products.messages.updateError"));
      throw error;
    }
  };

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);

  const handleDeleteClick = (id: string) => {
    setProductToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const { publicKey: pushKey, load: loadPush, announceProduct } = usePushStore();
  useEffect(() => { loadPush(); }, [loadPush]);
  const [toAnnounce, setToAnnounce] = useState<{ id: string; name: string } | null>(null);

  const announce = async () => {
    if (!toAnnounce) return;
    try {
      const count = await announceProduct(toAnnounce.id);
      if (count) toast.success(t("admin.products.announce.success", { count }));
      else toast.info(t("admin.products.announce.none"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("push.error"));
    } finally {
      setToAnnounce(null);
    }
  };

  const deleteProduct = async () => {
    if (!productToDelete) return;

    try {
      await deleteProductById(productToDelete);
      toast.success(t("admin.products.delete.success"));
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsDeleteDialogOpen(false);
      setProductToDelete(null);
    }
  };

  const toggleFeatured = async (id: string, currentFeatured: boolean) => {
    try {
      const updatedProduct = await updateProductById(id, { isFeatured: !currentFeatured });
      toast.success(updatedProduct.isFeatured ? t("admin.products.messages.featuredSuccess") : t("admin.products.messages.unfeaturedSuccess"));
    } catch {
      toast.error(t("admin.products.messages.updateError"));
    }
  };

  const columns: Column<any>[] = [
    {
      header: t("common.product"),
      render: (product) => (
        <div className="flex items-center gap-4 py-2">
          {product.images?.[0] ? (
            <ImageLightbox
              src={product.images[0]}
              alt={product.name}
              images={product.images}
              className="w-12 h-16 bg-secondary/20 rounded-sm overflow-hidden flex-shrink-0"
              imgClassName="w-full h-full object-cover"
            />
          ) : (
            <div className="w-12 h-16 bg-secondary/20 rounded-sm overflow-hidden flex-shrink-0 flex items-center justify-center">
              <Package className="w-4 h-4 text-muted-foreground/40" />
            </div>
          )}
          <div className="flex flex-col text-left">
            <span className="font-bold text-sm tracking-tight">{product.name}</span>
            <span className="text-sm text-muted-foreground">{product.category?.name || t("admin.products.uncategorized")}</span>
          </div>
        </div>
      ),
    },
    {
      header: `${t("admin.products.columns.price")} (₹)`,
      headerClassName: "text-right",
      className: "text-right",
      render: (product) => (
        <EditableCell
          productId={product.id}
          field="finalPrice"
          initialValue={product.price - (product.discount || 0)}
          onSave={handleInlineUpdate}
          className="text-right font-medium"
          renderValue={(val) => `₹${Number(val).toLocaleString()}`}
        />
      ),
    },
    {
      header: `${t("common.discount")} (%)`,
      headerClassName: "text-right",
      className: "text-right",
      render: (product) => (
        <EditableCell
          productId={product.id}
          field="discountPercent"
          initialValue={product.price > 0 ? ((product.discount || 0) / product.price) * 100 : 0}
          onSave={handleInlineUpdate}
          className="text-right font-medium"
          renderValue={(val) => `${Math.round(val)}%`}
        />
      ),
    },
    {
      header: t("common.stock"),
      headerClassName: "text-center",
      className: "text-center",
      render: (product) => (
        <EditableCell
          productId={product.id}
          field="stock"
          initialValue={product.stock}
          onSave={handleInlineUpdate}
          className="text-center font-bold"
          renderValue={(val) => {
            const isOutOfStock = val === 0;
            const isLowStock = val > 0 && val <= 5;
            return (
              <span className={cn(
                isOutOfStock ? "text-destructive" :
                  isLowStock ? "text-amber-500" :
                    "text-foreground"
              )}>
                {val}
              </span>
            );
          }}
        />
      ),
    },
    {
      header: t("common.featured"),
      headerClassName: "text-center",
      className: "text-center",
      render: (product) => (
        <div className="flex justify-center">
          <Switch
            checked={product.isFeatured}
            onCheckedChange={() => toggleFeatured(product.id, product.isFeatured)}
          />
        </div>
      ),
    },
    {
      header: t("common.status"),
      render: (product) => {
        const isOutOfStock = product.stock === 0;
        const isLowStock = product.stock > 0 && product.stock <= 5;
        return (
          <Badge
            variant="outline"
            className={cn(
              "h-6 rounded-md px-2 text-xs font-medium",
              isOutOfStock
                ? "border-destructive text-destructive bg-destructive/5"
                : isLowStock
                  ? "border-amber-500 text-amber-500 bg-amber-500/5"
                  : "border-success text-success bg-success/5"
            )}
          >
            {isOutOfStock ? t("common.outOfStock") : isLowStock ? t("common.lowStock") : t("common.inStock")}
          </Badge>
        );
      },
    },
    {
      header: "",
      className: "text-right",
      render: (product) => (
        <div className="flex justify-end gap-1">
          {pushKey && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-primary"
              title={t("admin.products.announce.action")}
              onClick={() => setToAnnounce(product)}
            >
              <Bell className="w-4 h-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            title={t("common.remove")}
            onClick={() => handleDeleteClick(product.id)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <div className="flex flex-wrap items-center gap-3">
        <Link href={ROUTES.ADMIN.PRODUCTS_NEW} className={cn(buttonVariants(), "h-12 gap-2 px-6 text-base")}>
          <Plus className="h-5 w-5" /> {t("admin.products.newProduct")}
        </Link>
        <Link href={ROUTES.ADMIN.PRODUCTS_BULK} className={cn(buttonVariants({ variant: "outline" }), "h-12 px-6 text-base")}>
          {t("admin.products.bulkUpload")}
        </Link>
      </div>
      <AdminFilterBar
        searchPlaceholder={t("admin.products.searchPlaceholder")}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
      >
        <AdminFilterDropdown
          label={t("common.categories")}
          icon={Filter}
          options={categories.map(c => ({ label: c.name, value: c.id }))}
          selectedValue={selectedCategoryId}
          onSelect={setSelectedCategoryId}
          allLabel={t("admin.products.categories.all")}
        />
        <AdminFilterDropdown
          label={t("common.status")}
          icon={Activity}
          options={[
            { label: t("common.lowStock"), value: "LOW_STOCK" },
            { label: t("common.outOfStock"), value: "OUT_OF_STOCK" }
          ]}
          selectedValue={activeStatus}
          onSelect={setActiveStatus}
          allLabel={t("admin.products.status.allStock")}
        />
      </AdminFilterBar>

      <AdminTable
        columns={columns}
        data={paginatedProducts}
        isLoading={isLoading}
        emptyMessage={t("admin.products.noResults")}
        rowKey={(p) => p.id}
        onRowClick={(p) => router.push(ROUTES.ADMIN.PRODUCTS_EDIT(p.id))}
        mobileCard={(product) => {
          const finalPrice = product.price - (product.discount || 0);
          const discountPercent = product.price > 0 ? ((product.discount || 0) / product.price) * 100 : 0;
          return (
            <div className="bg-background border border-border/50 rounded-sm p-3 flex gap-3">
              {product.images?.[0] ? (
                <ImageLightbox
                  src={product.images[0]}
                  alt={product.name}
                  images={product.images}
                  className="w-12 h-16 bg-secondary/20 rounded-sm overflow-hidden flex-shrink-0"
                  imgClassName="w-full h-full object-cover"
                />
              ) : (
                <div className="w-12 h-16 bg-secondary/20 rounded-sm overflow-hidden flex-shrink-0 flex items-center justify-center">
                  <Package className="w-4 h-4 text-muted-foreground/40" />
                </div>
              )}
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-start justify-between gap-1">
                  <div className="min-w-0">
                    <p className="font-bold text-sm tracking-tight truncate">{product.name}</p>
                    <p className="text-sm text-muted-foreground">{(product.category as Category)?.name || t("admin.products.uncategorized")}</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant="ghost" size="icon" className="h-7 w-7 -mr-1 flex-shrink-0">
                        <MoreVertical className="w-3.5 h-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <Link href={ROUTES.ADMIN.PRODUCTS_EDIT(product.id)}>
                        <DropdownMenuItem className="gap-2 cursor-pointer">
                          <Edit2 className="w-4 h-4" /> {t("common.edit")}
                        </DropdownMenuItem>
                      </Link>
                      {pushKey && (
                        <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => setToAnnounce(product)}>
                          <Bell className="w-4 h-4" /> {t("admin.products.announce.action")}
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem className="gap-2 text-destructive focus:text-destructive cursor-pointer" onClick={() => handleDeleteClick(product.id)}>
                        <Trash2 className="w-4 h-4" /> {t("common.remove")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="flex items-center divide-x divide-border/50 text-xs text-muted-foreground">
                  <span className="flex items-center gap-0.5 pr-3">₹<MobileEditField value={finalPrice} onSave={(v) => handleInlineUpdate(product.id, "finalPrice", v)} /></span>
                  <span className="flex items-center gap-0.5 px-3"><MobileEditField value={Math.round(discountPercent)} onSave={(v) => handleInlineUpdate(product.id, "discountPercent", v)} />%</span>
                  <span className="flex items-center gap-0.5 pl-3">{t("common.stock")} <MobileEditField value={product.stock} onSave={(v) => handleInlineUpdate(product.id, "stock", v)} /></span>
                </div>
                <div className="flex items-center justify-end">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm text-muted-foreground">{t("common.featured")}</span>
                    <Switch checked={product.isFeatured} onCheckedChange={() => toggleFeatured(product.id, product.isFeatured)} />
                  </div>
                </div>
              </div>
            </div>
          );
        }}
      />

      <TablePagination
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />

      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={deleteProduct}
        title={t("admin.products.delete.title")}
        description={t("admin.products.delete.description")}
        confirmText={t("common.remove")}
        variant="destructive"
      />

      <ConfirmationDialog
        open={!!toAnnounce}
        onOpenChange={(open) => { if (!open) setToAnnounce(null); }}
        onConfirm={announce}
        title={t("admin.products.announce.title")}
        description={t("admin.products.announce.description", { name: toAnnounce?.name ?? "" })}
        confirmText={t("admin.products.announce.confirm")}
        variant="primary"
      />
    </div>
  );
}
