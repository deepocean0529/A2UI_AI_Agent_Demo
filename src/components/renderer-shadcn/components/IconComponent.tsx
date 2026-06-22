"use client";

import {
  Star,
  Heart,
  ShoppingCart,
  Mail,
  Phone,
  User,
  Home,
  Search,
  Settings,
  ChevronRight,
  Check,
  X,
  Plus,
  Minus,
  ArrowRight,
  Package,
  Truck,
  CreditCard,
  Lock,
  Info,
  LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  star: Star,
  heart: Heart,
  cart: ShoppingCart,
  "shopping-cart": ShoppingCart,
  mail: Mail,
  phone: Phone,
  user: User,
  home: Home,
  search: Search,
  settings: Settings,
  "chevron-right": ChevronRight,
  check: Check,
  x: X,
  plus: Plus,
  minus: Minus,
  "arrow-right": ArrowRight,
  package: Package,
  truck: Truck,
  "credit-card": CreditCard,
  lock: Lock,
  info: Info,
};

interface IconComponentProps {
  name: string;
  size?: number;
  className?: string;
}

export function IconComponent({ name, size = 16, className }: IconComponentProps) {
  const Icon = ICON_MAP[name.toLowerCase()] ?? Info;
  return <Icon size={size} className={className} />;
}
