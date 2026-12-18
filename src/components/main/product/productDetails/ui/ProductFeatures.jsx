import { LuCheck, LuListChecks } from "react-icons/lu";

function toFeatureText(value) {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return "";
}

// Keep only features with a displayable title and value.
function normalizeFeatures(features) {
  if (!Array.isArray(features)) return [];

  return features
    .map((feature) => ({
      title: toFeatureText(feature?.title),
      value: toFeatureText(feature?.value),
    }))
    .filter(({ title, value }) => title && value);
}

export default function ProductFeatures({ features }) {
  const items = normalizeFeatures(features);
  if (items.length === 0) return null;

  return (
    <section
      dir="rtl"
      className="mt-10 overflow-hidden rounded-[28px] border border-[#2D5A3C]/15 bg-white shadow-[0_16px_44px_-28px_rgba(45,90,60,0.35)] sm:rounded-[32px]"
    >
      {/* Section heading */}
      <header className="flex items-center gap-3 border-b border-[#2D5A3C]/10 bg-gradient-to-l from-[#EAF2EC] to-[#FAF9F5] px-4 py-5 sm:gap-4 sm:px-7 sm:py-6">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#2D5A3C] text-white sm:h-12 sm:w-12">
          <LuListChecks aria-hidden="true" className="h-5 w-5" />
        </span>

        <div className="min-w-0">
          <h2 className="text-lg font-black text-[#232B25] sm:text-2xl">
            ویژگی‌های محصول
          </h2>
          <p className="mt-1 text-xs leading-6 text-[#5A685D] sm:text-sm">
            مشخصات محصول در یک نگاه
          </p>
        </div>
      </header>

      {/* Responsive specification cards */}
      <dl className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:gap-4 sm:p-6 lg:grid-cols-3">
        {items.map(({ title, value }, index) => (
          <div
            key={`${title}-${index}`}
            className="min-w-0 rounded-2xl border border-[#2D5A3C]/10 bg-[#F7F9F6] p-4"
          >
            <dt className="flex items-center gap-2.5 text-sm font-bold text-[#2D5A3C]">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#E7F0E9]">
                <LuCheck aria-hidden="true" className="h-4 w-4" />
              </span>
              <span className="min-w-0 break-words">{title}</span>
            </dt>

            <dd
              dir="auto"
              className="mt-2 break-words text-start text-sm leading-7 text-[#37463D]"
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
