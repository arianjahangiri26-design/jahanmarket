// src/components/static-pages/contact/AboutUsView.jsx
import React from "react";
import { Card, Chip } from "@heroui/react";
import { ShieldCheck, Truck, RefreshCw, HeartHandshake, Award } from "lucide-react";

export default function AboutUsView() {
  const values = [
    {
      icon: <Award className="text-primary" size={28} />,
      title: "اصالت و خلوص ۱۰۰٪",
      desc: "تضمین اصالت تمامی عصاره‌ها و عرقیات سنتی بدون هیچ‌گونه ماده افزودنی شیمیایی.",
    },
    {
      icon: <Truck className="text-primary" size={28} />,
      title: "ارسال سریع و مطمئن",
      desc: "بسته‌بندی ایمن ضدضربه و تحویل در سریع‌ترین زمان ممکن به سراسر کشور.",
    },
    {
      icon: <RefreshCw className="text-primary" size={28} />,
      title: "ضمانت بازگشت وجه",
      desc: "در صورت عدم رضایت یا وجود هرگونه مغایرت، سفارش شما با کمال احترام مرجوع می‌شود.",
    },
    {
      icon: <ShieldCheck className="text-primary" size={28} />,
      title: "بهداشت و استاندارد",
      desc: "دارای گواهی‌های سلامت و بهداشت تحت نظارت دقیق متخصصین طب سنتی و گیاهی.",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-14 space-y-12" dir="rtl">
      {/* Header */}
      <section className="text-center space-y-4 max-w-3xl mx-auto">
        <Chip color="primary" variant="flat" startContent={<HeartHandshake size={16} />} className="px-3 py-1 font-medium">
          درباره ما
        </Chip>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-foreground">
          داستان سنترا؛ پیوند طبیعت و اصالت
        </h1>
        <p className="text-default-600 text-sm sm:text-base leading-relaxed">
          سنترا (Sentra) با هدف احیای فرهنگ سلامت و دسترسی آسان به باکیفیت‌ترین عرقیات و عصاره‌های ناب سنتی پایه‌گذاری شد.
        </p>
      </section>

      {/* Story Card */}
      <Card shadow="sm" className="border border-default-200 bg-content1 p-6 sm:p-10">
        <div className="space-y-4 text-sm sm:text-base leading-8 text-default-700">
          <p>
            ما در سنترا بر این باوریم که شفا و تندرستی در دل طبیعت نهفته است. سنترا از کلمه «کانون اصلی عصاره‌ها» و همچنین تداعی‌گر رایحه ناب گیاهی الهام گرفته شده است تا بتواند استانداردی تازه در بازار محصولات ارگانیک ایران تعریف کند.
          </p>
          <hr className="my-6 border-default-200" />
          <p>
            تیم ما متشکل از کارشناسان باتجربه حوزه گیاهان دارویی است که فرایند تولید، تقطیر سنتی و تست خلوص را از مزرعه تا مرحله بطری‌ریزی به دقت رصد می‌کنند.
          </p>
        </div>
      </Card>

      {/* Values Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {values.map((v, idx) => (
          <Card key={idx} shadow="sm" className="border border-default-200 bg-content1 p-6 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center">
              {v.icon}
            </div>
            <h3 className="font-bold text-foreground text-base">{v.title}</h3>
            <p className="text-xs sm:text-sm text-default-500 leading-6">{v.desc}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
