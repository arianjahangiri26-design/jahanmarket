import Link from "next/link";
import { Card, CardBody } from "@heroui/react";

const sections = [
  {
    id: "account",
    title: "حساب کاربری و اطلاعات سفارش",
    paragraphs: [
      "هنگام ثبت سفارش، نام گیرنده، شماره تماس و نشانی تحویل را بررسی کنید. اگر بعد از ثبت سفارش متوجه اشتباهی شدید، شماره سفارش و اطلاعاتی را که باید اصلاح شوند به پشتیبانی اعلام کنید.",
      "کد ورود و اطلاعات دسترسی حساب خود را در اختیار دیگران قرار ندهید. اگر فعالیتی در حساب می‌بینید که مربوط به شما نیست، موضوع را از طریق صفحه تماس با ما پیگیری کنید.",
    ],
  },
  {
    id: "orders-and-payment",
    title: "ثبت سفارش و پرداخت",
    paragraphs: [
      "پیش از پرداخت، مشخصات کالا، تعداد، مبلغ نهایی و هزینه ارسال را در خلاصه سفارش بررسی کنید. مبلغ‌های فروشگاه به تومان نمایش داده می‌شوند.",
      "اگر مبلغی از حساب شما کسر شد اما وضعیت سفارش مشخص نبود، پیش از پرداخت دوباره، وضعیت سفارش را بررسی کنید. برای پیگیری از پشتیبانی، شماره سفارش یا شناسه پیگیری تراکنش را آماده داشته باشید.",
    ],
  },
  {
    id: "shipping",
    title: "ارسال و تحویل سفارش",
    paragraphs: [
      "هنگام انتخاب روش ارسال، هزینه و بازه تحویل اعلام‌شده برای سفارش خود را بررسی کنید. اگر لازم است نشانی یا مشخصات گیرنده را تغییر دهید، هرچه زودتر با پشتیبانی هماهنگ کنید.",
      "اگر بسته در زمان تحویل آسیب ظاهری دارد یا کالای دریافتی با جزئیات سفارش مطابقت ندارد، شماره سفارش و شرح مشکل را برای پشتیبانی بفرستید تا موضوع قابل بررسی باشد.",
    ],
  },
  {
    id: "returns",
    title: "لغو سفارش و مرجوعی کالا",
    paragraphs: [
      "برای درخواست لغو یا مرجوعی، شماره سفارش، نام کالا و دلیل درخواست را از طریق راه‌های ارتباطی فروشگاه اعلام کنید.",
      "پیش از فرستادن کالا، روش بازگشت و نشانی دریافت مرسوله را با پشتیبانی هماهنگ کنید. شرایط مرجوعی، هزینه ارسال برگشت و شیوه بازپرداخت را برای سفارش خود بررسی کنید.",
    ],
  },
  {
    id: "support",
    title: "ارتباط با پشتیبانی",
    paragraphs: [
      "برای پرسش درباره خرید، پرداخت، ارسال یا مرجوعی، از راه‌های اعلام‌شده در صفحه تماس با ما استفاده کنید. اگر موضوع به خریدی مربوط است، شماره سفارش را هم در پیام خود بنویسید.",
      "برای پیگیری، رمز عبور، رمز یک‌بارمصرف یا اطلاعات کامل کارت بانکی را ارسال نکنید.",
    ],
  },
];

const focusStyles =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

function TermsNavigation() {
  return (
    <nav aria-label="فهرست بخش‌های قوانین">
      <ul className="space-y-1">
        {sections.map(({ id, title }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className={`block rounded-xl px-3 py-2.5 text-sm leading-6 text-default-700 transition-colors hover:bg-default-100 hover:text-foreground ${focusStyles}`}
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function TermsView() {
  return (
    <article
      dir="rtl"
      aria-labelledby="terms-title"
      className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-14"
    >
      <header className="relative isolate overflow-hidden rounded-3xl border border-default-200 bg-default-50 px-6 py-10 sm:px-10 sm:py-14">
        {/* Keep the decorative layer outside the accessibility tree. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent"
        />
        <h1
          id="terms-title"
          className="text-3xl font-extrabold leading-tight text-foreground sm:text-5xl"
        >
          قوانین و مقررات جهان مارکت
        </h1>
        <p className="mt-5 max-w-2xl text-sm leading-8 text-default-700 sm:text-base">
          راهنمای ثبت سفارش، پرداخت، تحویل و مرجوعی کالا در جهان مارکت.
          از فهرست زیر می‌توانید مستقیم به بخش موردنیازتان بروید.
        </p>
      </header>

      {/* Native disclosure keeps the mobile navigation usable without client state. */}
      <details className="mt-6 rounded-2xl border border-default-200 bg-content1 p-4 lg:hidden">
        <summary className={`cursor-pointer rounded-lg px-2 py-1 font-semibold ${focusStyles}`}>
          فهرست مطالب
        </summary>
        <div className="mt-3">
          <TermsNavigation />
        </div>
      </details>

      <div className="mt-6 grid items-start gap-6 lg:mt-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="hidden lg:sticky lg:top-28 lg:block">
          <Card shadow="none" className="border border-default-200 bg-content1">
            <CardBody className="p-4">
              <p className="mb-2 px-3 text-sm font-bold text-foreground">
                فهرست مطالب
              </p>
              <TermsNavigation />
            </CardBody>
          </Card>
        </aside>

        <div className="min-w-0 space-y-4">
          {sections.map(({ id, title, paragraphs }) => (
            <section
              key={id}
              id={id}
              aria-labelledby={`${id}-title`}
              className="scroll-mt-28 rounded-2xl border border-default-200 bg-content1 p-5 sm:p-7"
            >
              <h2
                id={`${id}-title`}
                className="mb-4 border-s-2 border-primary ps-3 text-lg font-bold leading-8 text-foreground sm:text-xl"
              >
                {title}
              </h2>
              <div className="space-y-3 text-sm leading-8 text-default-700 sm:text-base sm:leading-9">
                {paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}

          <Card shadow="none" className="border border-primary/25 bg-primary/10">
            <CardBody className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h2 className="font-bold text-foreground">درباره سفارش‌تان سؤال دارید؟</h2>
                <p className="mt-1 text-sm leading-7 text-default-700">
                  راه‌های ارتباط با پشتیبانی جهان مارکت را ببینید.
                </p>
              </div>
              <Link
                href="/contact-us"
                className={`inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 ${focusStyles}`}
              >
                تماس با ما
              </Link>
            </CardBody>
          </Card>
        </div>
      </div>
    </article>
  );
}
