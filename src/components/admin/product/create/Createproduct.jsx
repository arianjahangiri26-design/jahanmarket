'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import ProductForm from '../form/FormProductAdmin';
import { useImageManager } from '@/lib/upload-manager/client/useImageUploadManagerClient';
import { productDefaultValues, productSchema } from '@/lib/validators/admin/product/product.schema';
import { useFetch } from '@/hooks/crud/UseCrud';

/**
 * ساخت آبجکت FormData استاندارد برای ارسال مقادیر متنی، JSON و فایل‌ها
 */
export const buildProductFormData = (data, imageManager) => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    if (typeof value === 'object' && !(value instanceof File) && !(value instanceof Blob)) {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, typeof value === 'string' ? value.trim() : String(value));
    }
  });

  // الصاق تصاویر
  if (imageManager?.preparePayload) {
    imageManager.preparePayload(formData);
  }

  return formData;
};

export default function CreateProductLogic() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [serverError, setServerError] = useState('');

  const { request: apiRequest, loading: submitLoading } = useFetch();

  const methods = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: productDefaultValues,
  });

  const imageManager = useImageManager({ checkDuplicates: true });

  // لود دسته‌بندی‌ها و کتابخانه تصاویر
  useEffect(() => {
    let isMounted = true;

    const fetchInitialData = async () => {
      try {
        const [catRes, uploadsRes] = await Promise.all([
          apiRequest({ url: '/api/admin/categories', method: 'GET' }),
          apiRequest({ url: '/api/admin/uploads', method: 'GET' }),
        ]);

        if (!isMounted) return;

        if (catRes.success) {
          const rawCat = catRes.data?.message?.data || catRes.data?.data || catRes.data;
          setCategories(Array.isArray(rawCat) ? rawCat : []);
        }

        if (uploadsRes.success) {
          const rawUploads = uploadsRes.data?.images || uploadsRes.data;
          imageManager.setAllLibraryImages(Array.isArray(rawUploads) ? rawUploads : []);
        }
      } catch (err) {
        console.error('Error fetching initial data:', err);
      }
    };

    fetchInitialData();

    return () => {
      isMounted = false;
    };
  }, [apiRequest]);

  const onSubmit = async (data) => {
    setServerError('');

    try {
      const payload = buildProductFormData(data, imageManager);

      const result = await apiRequest({
        url: '/api/admin/products',
        method: 'POST',
        data: payload,
      });

      if (!result.success) {
        throw new Error(result.error || 'خطا در ایجاد محصول');
      }

      methods.reset(productDefaultValues);
      imageManager.resetImages();

      router.push('/admin/products');
      router.refresh();
    } catch (err) {
      setServerError(err.message || 'خطای غیرمنتظره‌ای رخ داد');
    }
  };

  return (
    <FormProvider {...methods}>
      <ProductForm
        onSubmit={onSubmit}
        loading={submitLoading}
        categories={categories}
        imageManager={imageManager}
        serverError={serverError}
        isEdit={false}
      />
    </FormProvider>
  );
}
