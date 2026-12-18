'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import ProductForm from '../form/FormProductAdmin';
import { useImageManager } from '@/lib/upload-manager/client/useImageUploadManagerClient';
import { productSchema, productDefaultValues } from '@/lib/validators/admin/product/product.schema';
 
import { useFetch } from '@/hooks/crud/UseCrud';
import { buildProductFormData } from '../create/Createproduct';
 
 
export default function EditProductLogic( ) {
  const router = useRouter();
  const params = useParams();
 const productId=params.id;
  const [categories, setCategories] = useState([]);
  const [serverError, setServerError] = useState('');
  const [initialLoading, setInitialLoading] = useState(true);
 

  const { request: apiRequest, loading: submitLoading } = useFetch();

  const methods = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: productDefaultValues,
  });

  const imageManager = useImageManager({ checkDuplicates: true });

  // واکشی موازی اطلاعات محصول، دسته‌بندی‌ها و تصاویر مدیا
  useEffect(() => {
    if (!productId) {
      setInitialLoading(false);
      return;
    }

    let isMounted = true;

    const loadData = async () => {
      setInitialLoading(true);
      setServerError('');

      try {
        const [prodRes, catRes, uploadsRes] = await Promise.all([
          apiRequest({ url: `/api/admin/products/${productId}`, method: 'GET' }),
          apiRequest({ url: '/api/admin/categories?page=1&limit=100', method: 'GET' }),
          apiRequest({ url: '/api/admin/uploads', method: 'GET' }),
        ]);

        if (!isMounted) return;

        // تنظیم دسته‌بندی‌ها
        if (catRes.success) {
          const rawCat = catRes.data?.data?.items || catRes.data?.items || catRes.data || [];
          setCategories(Array.isArray(rawCat) ? rawCat : []);
        }

        // تنظیم تصاویر کتابخانه
        if (uploadsRes.success) {
          const rawUploads = uploadsRes.data?.data || uploadsRes.data?.items || uploadsRes.data || [];
          imageManager.setAllLibraryImages(Array.isArray(rawUploads) ? rawUploads : []);
        }

        // پر کردن فیلدهای فرم محصول
        if (prodRes.success) {
          const product = prodRes.data?.data || prodRes.data;

          if (product) {
            methods.reset({
              name: product.name || '',
              slug: product.slug || '',
              price: product.price ?? '',
              salePrice: product.salePrice ?? '',
              stock: product.stock ?? '',
              category: product.category?._id || product.category || '',
              description: product.description || '',
              summary: product.summary || '',
              brand: product.brand || '',
              sku: product.sku || '',
              seo: {
                title: product.seo?.title || '',
                description: product.seo?.description || '',
              },
              features: Array.isArray(product.features) ? product.features : [],
              isActive: product.isActive ?? true,
            });

            if (Array.isArray(product.images)) {
              imageManager.setExistingImages(product.images);
            }
          }
        } else {
          setServerError(prodRes.error || 'خطا در بارگذاری اطلاعات محصول');
        }
      } catch (err) {
        console.error('Fetch error:', err);
        if (isMounted) {
          setServerError('خطای غیرمنتظره در ارتباط با سرور');
        }
      } finally {
        if (isMounted) {
          setInitialLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [productId, apiRequest]);

  const onSubmit = async (data) => {
    setServerError('');

    try {
      const payload = buildProductFormData(data, imageManager);

      const result = await apiRequest({
        url: `/api/admin/products/${productId}`,
        method: 'PUT',
        data: payload,
      });

      if (!result.success) {
        throw new Error(result.error || 'خطا در بروزرسانی محصول');
      }

      router.push('/admin/products');
      router.refresh();
    } catch (err) {
      setServerError(err.message || 'خطای غیرمنتظره‌ای رخ داد');
    }
  };

  if (initialLoading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          <p className="mt-4 text-sm text-slate-600">در حال دریافت اطلاعات محصول...</p>
        </div>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <ProductForm
        onSubmit={onSubmit}
        loading={submitLoading}
        categories={categories}
        imageManager={imageManager}
        serverError={serverError}
        isEdit={true}
      />
    </FormProvider>
  );
}
