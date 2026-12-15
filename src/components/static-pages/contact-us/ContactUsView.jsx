// src/components/static-pages/contact-us/ContactUsView.jsx
"use client";

import React, { useState } from "react";
import { Card, Input, Button, Chip } from "@heroui/react";
import { Phone, Mail, MapPin, Clock, Send, MessageSquare } from "lucide-react";

export default function ContactUsView() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    // شبیه‌سازی ارسال پیام
    setTimeout(() => {
      setLoading(false);
      setStatus("success");
    }, 1000);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 md:py-16 space-y-12">
      {/* Header */}
      <section className="text-center space-y-4 max-w-2xl mx-auto">
        <Chip
          color="primary"
          variant="flat"
          startContent={<MessageSquare size={16} />}
          className="px-3 py-1 font-medium"
        >
          پل‌های ارتباطی
        </Chip>
        <h1 className="text-3xl md:text-5xl font-extrabold text-foreground">
          تماس با ما
        </h1>
        <p className="text-default-500 text-sm md:text-base leading-relaxed">
          پیشنهاد، انتقاد یا سوالی دارید؟ همکاران ما در سنترا مشتاقانه آماده پاسخگویی و راهنمایی شما هستند.
        </p>
      </section>

      {/* Main Grid: Info + Form */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Contact Info Cards (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card shadow="sm" className="border border-default-100 p-5">
            <div className="flex flex-row items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Phone size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-sm">شماره تماس پشتیبانی</h3>
                <p className="text-default-500 font-mono text-sm mt-1 dir-ltr text-right">
                  ۰۲۱-۱۲۳۴۵۶۷۸
                </p>
              </div>
            </div>
          </Card>

          <Card shadow="sm" className="border border-default-100 p-5">
            <div className="flex flex-row items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary shrink-0">
                <Mail size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-sm">پست الکترونیک</h3>
                <p className="text-default-500 font-mono text-sm mt-1">
                  support@centra.ir
                </p>
              </div>
            </div>
          </Card>

          <Card shadow="sm" className="border border-default-100 p-5">
            <div className="flex flex-row items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center text-warning shrink-0">
                <MapPin size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-sm">دفتر مرکزی</h3>
                <p className="text-default-500 text-sm mt-1 leading-relaxed">
                  تهران، خیابان ولیعصر، نرسیده به میدان ونک، برج نگین، طبقه ۴
                </p>
              </div>
            </div>
          </Card>

          <Card shadow="sm" className="border border-default-100 p-5">
            <div className="flex flex-row items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center text-success shrink-0">
                <Clock size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-sm">ساعات کاری</h3>
                <p className="text-default-500 text-sm mt-1">شنبه تا چهارشنبه ۹:۰۰ الی ۱۸:۰۰</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Contact Form (7 Cols) */}
        <Card shadow="sm" className="lg:col-span-7 border border-default-100 p-6 md:p-8">
          <h2 className="text-xl font-bold text-foreground mb-6">ارسال پیام مستقیم</h2>

          {status === "success" ? (
            <div className="bg-success-50 text-success-700 p-4 rounded-xl text-center text-sm font-medium">
              پیام شما با موفقیت دریافت شد. به زودی با شما تماس خواهیم گرفت.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="نام و نام خانوادگی"
                  placeholder="مثال: آرین جهانگیری"
                  variant="bordered"
                  isRequired
                />
                <Input
                  label="شماره موبایل"
                  placeholder="۰۹۱۲..."
                  type="tel"
                  variant="bordered"
                  isRequired
                />
              </div>

              <Input
                label="موضوع پیام"
                placeholder="موضوع خود را وارد کنید"
                variant="bordered"
                isRequired
              />

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground block">
                  متن پیام شما <span className="text-danger">*</span>
                </label>
                <textarea
                  rows={5}
                  required
                  placeholder="دیدگاه، پرسش یا انتقاد خود را شرح دهید..."
                  className="w-full rounded-xl border-2 border-default-200 bg-transparent px-3 py-2 text-sm text-foreground outline-none transition-colors hover:border-default-400 focus:border-primary focus:ring-0 placeholder:text-default-400"
                />
              </div>

              <Button
                type="submit"
                color="primary"
                size="lg"
                className="w-full md:w-auto font-medium"
                isLoading={loading}
                endContent={<Send size={18} />}
              >
                ارسال پیام
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
