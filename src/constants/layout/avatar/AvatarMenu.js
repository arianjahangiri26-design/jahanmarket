import {
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  ShoppingBag,
  User,
  UserPlus,
} from "lucide-react";

export const AUTH_USER_MENU = [
  {
    label: "پروفایل",
    href: "/user-panel",
    icon: User,
  },
 
  {
    label: "علاقه‌مندی‌ها",
    href: "/favorites",
    icon: Heart,
  },
  {
    label: "سفارش‌ها",
    href: "/user-panel/orders",
    icon: ShoppingBag,
  },
];

export const GUEST_USER_MENU = [
  {
    label: "ورود",
    href: "/login",
    icon: LogIn,
  },
  {
    label: "ثبت‌نام",
    href: "/register",
    icon: UserPlus,
  },
];

export const LOGOUT_MENU = {
  label: "خروج از حساب",
  action: "logout",
  icon: LogOut,
};
