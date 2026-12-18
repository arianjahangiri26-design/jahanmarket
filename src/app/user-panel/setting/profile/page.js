import EditPhoneUI from "@/components/user-panel/setting/profile/EditeInformationUI";

 
export const metadata = {
  title: "تنظیمات حساب کاربری",
  robots: { index: false, follow: false, nocache: true },
};

export default function ProfileSettingPage() {
  return (
    <section className="space-y-6">
      <h1 className="text-lg font-black text-slate-900">تنظیمات حساب</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <EditPhoneUI />
      </div>
    </section>
  );
}
