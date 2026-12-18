'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useFetch } from '@/hooks/crud/UseCrud';

/**
 * ProductsListLogic Component
 * 
 * مدیریت و نمایش لیست محصولات:
 * - واکشی داده‌ها با useFetch هوک اختصاصی
 * - استخراج هوشمند محصولات از ساختار تو‌در‌توی API (data.data.products)
 * - فیلتر براساس وضعیت (فعال / غیرفعال / همه)
 * - مرتب‌سازی (جدیدترین، قدیمی‌ترین، آخرین تغییرات)
 * - عملیات حذف با تأیید و بروزرسانی آنی جدول
 * - هدایت به صفحات ایجاد و ویرایش محصول
 */
export default function ProductsListLogic() {
  const router = useRouter();

  // وضعیت‌های محلی
  const [rawProducts, setRawProducts] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all'); // all | active | inactive
  const [sortBy, setSortBy] = useState('newest'); // newest | oldest | updated
  const [deletingId, setDeletingId] = useState(null);

  // هوک‌های اختصاصی ارسال درخواست
  const { request: fetchApi, loading, error } = useFetch();
  const { request: deleteApi } = useFetch();

  /**
   * واکشی لیست محصولات از سرور
   */
  const loadProducts = useCallback(async () => {
    const result = await fetchApi({
      url: '/api/admin/products',
      method: 'GET',
    });

    if (result.success && result.data) {
      const responseData = result.data;

      // استخراج آرایه محصولات با پشتیبانی کامل از تمام ساختارهای خروجی API
      const products =
        responseData?.data?.products ||
        responseData?.products ||
        responseData?.data ||
        (Array.isArray(responseData) ? responseData : []);

      if (Array.isArray(products)) {
        setRawProducts(products);
      } else {
        console.error('ساختار داده‌های محصول نامعتبر است:', responseData);
      }
    }
  }, [fetchApi]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  /**
   * فیلتر و مرتب‌سازی محصولات سمت کلاینت
   */
  const filteredProducts = rawProducts
    .filter((product) => {
      if (statusFilter === 'active') return product.isActive === true;
      if (statusFilter === 'inactive') return product.isActive === false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      if (sortBy === 'oldest') {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
      if (sortBy === 'updated') {
        return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
      }
      return 0;
    });

  /**
   * حذف محصول
   */
  const handleDelete = async (productId) => {
    if (!window.confirm('آیا از حذف این محصول مطمئن هستید؟ این عملیات قابل بازگشت نیست.')) {
      return;
    }

    setDeletingId(productId);

    try {
      const res = await deleteApi({
        url: `/api/admin/products/${productId}`,
        method: 'DELETE',
      });

      if (res.success) {
        setRawProducts((prev) => prev.filter((p) => p._id !== productId));
      } else {
        alert(res.error || 'خطا در حذف محصول رخ داده است');
      }
    } catch (err) {
      console.error('Error deleting product:', err);
      alert('خطای غیرمنتظره‌ای در حذف محصول پیش آمد');
    } finally {
      setDeletingId(null);
    }
  };

  /**
   * ناوبری به صفحه ویرایش
   */
  const handleEdit = (productId) => {
    router.push(`/admin/product/edit/${productId}`);
  };

  /**
   * ناوبری به صفحه ایجاد محصول
   */
  const handleCreate = () => {
    router.push('/admin/product/create');
  };

  /**
   * لودینگ اولیه
   */
  if (loading && rawProducts.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-base text-gray-600 font-medium">در حال بارگذاری محصولات...</p>
        </div>
      </div>
    );
  }

  /**
   * خطای واکشی داده‌ها
   */
  if (error && rawProducts.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] px-4" dir="rtl">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 max-w-md w-full text-center">
          <p className="text-lg text-red-600 font-bold mb-2">خطا در دریافت اطلاعات</p>
          <p className="text-sm text-red-500 mb-5">{error}</p>
          <button
            onClick={loadProducts}
            className="w-full bg-red-600 text-white px-4 py-2.5 rounded-xl hover:bg-red-700 font-medium transition"
          >
            تلاش مجدد
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800">مدیریت محصولات</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">مشاهده، ویرایش و مدیریت موجودی کالاها</p>
        </div>
        <button
          onClick={handleCreate}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl transition font-medium shadow-sm hover:shadow flex items-center gap-2"
        >
          <span>+</span>
          <span>افزودن محصول جدید</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6">
        <div className="flex gap-4 flex-wrap">
          {/* Status Filter */}
          <div className="flex-1 min-w-[160px]">
            <label className="block text-xs font-semibold text-gray-600 mb-2">
              وضعیت انتشار
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
            >
              <option value="all">همه وضعیت‌ها</option>
              <option value="active">فعال</option>
              <option value="inactive">غیرفعال</option>
            </select>
          </div>

          {/* Sort Filter */}
          <div className="flex-1 min-w-[160px]">
            <label className="block text-xs font-semibold text-gray-600 mb-2">
              مرتب‌سازی
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
            >
              <option value="newest">جدیدترین</option>
              <option value="oldest">قدیمی‌ترین</option>
              <option value="updated">آخرین ویرایش</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p className="text-base font-medium">هیچ محصولی مطابق با فیلترها یافت نشد.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3.5 text-right text-xs font-bold text-gray-500">تصویر</th>
                  <th className="px-6 py-3.5 text-right text-xs font-bold text-gray-500">نام کالا و برند</th>
                  <th className="px-6 py-3.5 text-right text-xs font-bold text-gray-500">دسته‌بندی</th>
                  <th className="px-6 py-3.5 text-right text-xs font-bold text-gray-500">قیمت پایه</th>
                  <th className="px-6 py-3.5 text-right text-xs font-bold text-gray-500">قیمت فروش</th>
                  <th className="px-6 py-3.5 text-right text-xs font-bold text-gray-500">موجودی</th>
                  <th className="px-6 py-3.5 text-right text-xs font-bold text-gray-500">وضعیت</th>
                  <th className="px-6 py-3.5 text-right text-xs font-bold text-gray-500">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {filteredProducts?.map((product) => {
                  const isDeleting = deletingId === product._id;
                  const thumb = product.images?.[0] || '/placeholder.png';

                  return (
                    <tr key={product._id} className="hover:bg-gray-50/70 transition">
                      {/* Product Image */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <img
                          src={thumb}
                          alt={product.name}
                          className="h-14 w-14 object-cover rounded-xl border border-gray-100 shadow-sm"
                          onError={(e) => {
                            e.currentTarget.src = '/placeholder.png';
                          }}
                        />
                      </td>

                      {/* Product Name & Brand */}
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-gray-900 line-clamp-1">{product.name}</div>
                        {product.brand ? (
                          <div className="text-xs text-gray-500 mt-0.5">برند: {product.brand}</div>
                        ) : null}
                      </td>

                      {/* Category */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {product.category?.name || product.category?.title || '—'}
                      </td>

                      {/* Price */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 font-semibold">
                        {Number(product.price || 0).toLocaleString('fa-IR')} ریال
                      </td>

                      {/* Sale Price */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-emerald-600 font-bold">
                        {product.salePrice != null
                          ? `${Number(product.salePrice).toLocaleString('fa-IR')} ریال`
                          : '—'}
                      </td>

                      {/* Stock */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {Number(product.stock || 0).toLocaleString('fa-IR')}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 text-xs font-semibold rounded-lg ${
                            product.isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {product.isActive ? 'فعال' : 'غیرفعال'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-3 space-x-reverse">
                        <button
                          type="button"
                          onClick={() => handleEdit(product.id)}
                          className="text-blue-600 hover:text-blue-800 transition"
                        >
                          ویرایش
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleDelete(product._id)}
                          className="text-rose-600 hover:text-rose-800 transition disabled:opacity-50"
                        >
                          {isDeleting ? 'در حال حذف...' : 'حذف'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Stats Footer */}
      <div className="mt-4 text-xs sm:text-sm text-gray-500 text-center font-medium">
        نمایش {filteredProducts.length} محصول از مجموع {rawProducts.length} محصول ثبت‌شده
      </div>
    </div>
  );
}
