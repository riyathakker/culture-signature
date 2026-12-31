"use client";

import { Suspense } from "react";
import { ProductForm } from "@/components/admin/ProductForm";
import { useSearchParams } from "next/navigation";
import { ProductFormSkeleton } from "@/components/admin/AdminSkeletons";

function NewProductWrapper() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  
  return <ProductForm productId={id || undefined} />;
}

export default function NewProductPage() {
  return (
    <Suspense fallback={
      <ProductFormSkeleton />
    }>
      <NewProductWrapper />
    </Suspense>
  );
}
