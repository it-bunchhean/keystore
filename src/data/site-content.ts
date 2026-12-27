import type { FeatureItem } from "@/types";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";
/** Static marketing copy and navigation. Not API data. */

export const siteConfig = {
  name: "keystore",
  tagline: "Online premium store for mechanical keyboards for creators and professionals.",
  year: 2026,
};

export const navLinks = [
  {
    label: "Shop",
    href: "/shop",
    children: [
      { label: "All keyboards", href: "/shop" },
      { label: "Core 65", href: "/shop/core-65" },
      { label: "Pro 75", href: "/shop/pro-75" },
      { label: "Air 60", href: "/shop/air-60" },
    ],
  },
  { label: "Switches", href: "/switches" },
  { label: "Keycaps", href: "/keycaps" },
  { label: "Compare", href: "/compare" },
  { label: "Support", href: "/support" },
  { label: "About", href: "/about" },
];

export const footerLinks = [
  { label: "Terms & Privacy", href: "#" },
  { label: "Support", href: "#" },
  { label: "Contact", href: "#" },
];

export const features: FeatureItem[] = [
  {
    id: "switch",
    icon: "switch",
    title: "Precision Switches",
    description: "Responsive tactile switches engineered for performance.",
  },
  {
    id: "battery",
    icon: "battery",
    title: "Long-lasting Battery",
    description: "Up to 90 hours on a single charge with efficient power.",
  },
  {
    id: "connect",
    icon: "connect",
    title: "Tri-mode Connection",
    description: "Seamlessly switch between USB-C, Bluetooth, and 2.4 GHz.",
  },
  {
    id: "build",
    icon: "build",
    title: "Aluminum Build",
    description: "CNC-milled cases with a quiet, gasket-mounted feel.",
  },
];

export const footerColumns = [
  {
    title: "Shop",
    links: [
      { label: "All keyboards", href: "/shop" },
      { label: "Core 65", href: "/shop/core-65" },
      { label: "Pro 75", href: "/shop/pro-75" },
      { label: "Air 60", href: "/shop/air-60" },
      { label: "Compare models", href: "/compare" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help center", href: "/support" },
      { label: "Shipping", href: "/support/shipping" },
      { label: "Returns & refunds", href: "/support/returns" },
      { label: "Warranty", href: "/support/warranty" },
      { label: "Contact us", href: "/contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Careers", href: "/careers" },
      { label: "Press", href: "/press" },
    ],
  },
] as const;

export const legalLinks = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Cookie Settings", href: "/cookies" },
] as const;

export const socialLinks = [
  { label: "Instagram", href: "https://instagram.com", icon: Instagram },
  { label: "YouTube", href: "https://youtube.com", icon: Youtube },
  { label: "Facebook", href: "https://facebook.com", icon: Facebook },
  { label: "X (Twitter)", href: "https://x.com", icon: Twitter },
] as const;
