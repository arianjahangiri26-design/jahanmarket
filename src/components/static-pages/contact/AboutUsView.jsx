// src/components/main/about-us/AboutUsView.jsx
"use client";

import React from "react";
import { Card, CardBody, Chip, Divider } from "@heroui/react";
import {
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  Award,
  Users,
  Target,
  Sparkles,
} from "lucide-react";

const stats = [
  { label: "کاربر فعال", value: "+۵۰,۰۰۰" },
  { label: "تنوع کالا", value: "+۱۰,۰۰۰" },
  { label: "سفارش موفق", value: "+۱۲۰,۰۰۰" },
  { label: "رضایت مشتریان", value: "۹۸.۶٪" },
];

const values = [
  {
    icon: ShieldCheck,
    title: "تضمین ۱۰۰٪ اصالت کالا",
    description: "تمامی محصولات مستقیماً از نمایندگی‌های رسمی و معتبر تأمین می‌شوند.",
  },
  {
    icon: Truck,
    title: "ارسال سریع و مطمئن",
    description: "بسته‌بندی ایمن و ارسال به تمام نقاط کشور در کوتاه‌ترین زمان ممکن.",
  },
  {
    icon: RotateCcw,
    title: "ضمانت ۷ روز بازگشت وجه",
    description: "امکان مرجوعی کالا در صورت وجود مغایرت یا نقص فنی طبق قوانین فروشگاه.",
  },
  {
    icon: Headphones,
    title: "پشتیبانی ۲۴ ساعته",
    description: "کارشناسان ما در تمام ساعات شبانه‌روز پاسخگوی پرسش‌های شما هستند.",
  },
];

export default function AboutUsView() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 md:py-16 space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-6 max-w-3xl mx-auto">
        <Chip
          color="primary"
          variant="flat"
          startContent={<Sparkles size={16} />}
          className="px-3 py-1 font-medium"
        >
          داستان ما
        </Chip>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground">
          درباره <span className="text-primary">جهان مارکت</span>
        </h1>
        <p className="text-default-500 text-base md:text-lg leading-relaxed">
          جهان مارکت حاصل تلاش تیمی جوان و متخصص است که با هدف ارتقای تجربه خرید آنلاین و دسترسی آسان به کالاهای باکیفیت و اصل، از سال ۱۴۰۲ فعالیت خود را آغاز کرده است.
        </p>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {stats.map((item, idx) => (
          <Card key={idx} shadow="sm" className="bg-default-50/50 border border-default-100">
            <CardBody className="text-center py-8">
              <span className="text-3xl md:text-4xl font-extrabold text-primary font-mono">
                {item.value}
              </span>
              <p className="text-default-600 font-medium mt-2 text-sm md:text-base">
                {item.label}
              </p>
            </CardBody>
          </Card>
        ))}
      </section>

      {/* Mission & Vision Section */}
      <section className="grid md:grid-cols-2 gap-8 items-stretch">
        <Card className="p-4 md:p-6 bg-gradient-to-br from-primary-50/30 to-background border border-primary-100">
          <CardBody className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Target size={28} />
            </div>
            <h2 className="text-2xl font-bold text-foreground">ماموریت ما</h2>
            <p className="text-default-600 leading-relaxed text-sm md:text-base">
              ماموریت ما در جهان مارکت ایجاد بستری امن، شفاف و سریع برای خرید اینترنتی است. ما واسطه‌های غیرضروری را حذف کرده‌ایم تا بالاترین کیفیت با منصفانه‌ترین قیمت به دست مصرف‌کننده نهایی برسد.
            </p>
          </CardBody>
        </Card>

        <Card className="p-4 md:p-6 bg-gradient-to-br from-secondary-50/30 to-background border border-secondary-100">
          <CardBody className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
              <Users size={28} />
            </div>
            <h2 className="text-2xl font-bold text-foreground">ارزش‌ها و مشتری‌مداری</h2>
            <p className="text-default-600 leading-relaxed text-sm md:text-base">
              اعتماد سرمایه اصلی ماست. ما متعهد به شفافیت در مشخصات کالا، سرعت در پاسخگویی و احترام به حقوق مصرف‌کننده در تمامی مراحل قبل و پس از خرید هستیم.
            </p>
          </CardBody>
        </Card>
      </section>

      <Divider className="my-8" />

      {/* Core Features */}
      <section className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">چرا جهان مارکت؟</h2>
          <p className="text-default-500 text-sm md:text-base">مزایایی که تجربه خریدی لذت‌بخش را برای شما رقم می‌زند</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((v, i) => {
            const Icon = v.icon;
            return (
              <Card key={i} shadow="sm" className="hover:border-primary/50 transition-all border border-default-100">
                <CardBody className="p-6 space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-default-100 flex items-center justify-center text-primary">
                    <Icon size={24} />
                  </div>
                  <h3 className="font-bold text-lg text-foreground">{v.title}</h3>
                  <p className="text-default-500 text-sm leading-relaxed">{v.description}</p>
                </CardBody>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
