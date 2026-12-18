"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFetch } from "@/hooks/crud/UseCrud";

import BannerAdsForm from "../form/BannerAdsForm";
import { createBannerAdsSchema } from "@/lib/validators/admin/bannerAdes/bannerAds.validation";

/**
 * Logic component for creating banner ads.
 */
export default function CreateBannerAdsLogic({ categories = [] }) {
  const router = useRouter();
  const { request, loading } = useFetch();
  const [serverError, setServerError] = useState("");

  const methods = useForm({
    resolver: zodResolver(createBannerAdsSchema),
    defaultValues: {
      title: "",
      description: "",
      link: "",
      order: 0,
      position: "main-slider",
      category: "",
      startsAt: "",
      endsAt: "",
      isActive: true,
    },
  });

  const handleCreateBanner = async (formData) => {
    setServerError("");

    try {
      const res = await request({
        method: "POST",
        url: "/api/admin/banner-ads",
        data: formData,
      });

      const isSuccess =
        res?.success ||
        res?.data?.success ||
        res?.status === 200 ||
        res?.status === 201;

      if (isSuccess) {
        router.push("/admin/banner-ads");
        router.refresh();
        return;
      }

      setServerError(
        res?.data?.message || res?.message || res?.error || "خطا در ایجاد بنر"
      );
    } catch {
      setServerError("خطا در برقراری ارتباط با سرور");
    }
  };

  return (
    <FormProvider {...methods}>
      <BannerAdsForm
        onSubmit={handleCreateBanner}
        loading={loading}
        serverError={serverError}
        categories={categories}
        submitText="ثبت بنر جدید"
        isEdit={false}
      />
    </FormProvider>
  );
}
