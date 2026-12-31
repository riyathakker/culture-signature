"use client";

import { Suspense } from "react";
import { ProductForm } from "@/components/admin/ProductForm";
import { useParams } from "next/navigation";
import { ProductFormSkeleton } from "@/components/admin/AdminSkeletons";

export default function EditProductPage() {
  const params = useParams();
  const productId = params.id as string;
  return (
    <Suspense fallback={
     <ProductFormSkeleton />
    }>
      <ProductForm productId={productId} />
    </Suspense>
  );
}
