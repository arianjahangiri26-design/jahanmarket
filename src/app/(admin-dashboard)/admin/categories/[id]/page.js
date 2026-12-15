// src/app/admin/categories/edit/[id]/page.jsx

import EditCategoryLogic from '@/components/admin/Category/edite/EditeCategory';

/**
 * Admin Category Edit Page
 * @param {{ params: Promise<{ id: string }> }} props
 */
export default async function EditCategoryPage({ params }) {
  // ✅ await کردن params
  const resolvedParams = await params;
  const categoryId = resolvedParams.id;

  return (
    <div>
      {/* ✅ categoryId رو pass کن */}
      <EditCategoryLogic categoryId={categoryId} />
    </div>
  );
}
