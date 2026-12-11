import type { FeatureItem } from "@/types";

/** Static marketing copy and navigation. Not API data. */

export const siteConfig = {
  name: "KeyStore",
  tagline: "Crafting premium mechanical keyboards for creators and professionals.",
  year: 2026,
};

export const navLinks = [
  { label: "Shop", href: "/shop" },
  { label: "Core 65", href: "/shop/core-65" },
  { label: "Pro 75", href: "/shop/pro-75" },
  { label: "Air 60", href: "/shop/air-60" },
];

export const footerLinks = [
  { label: "Terms & Privacy", href: "#" },
  { label: "Support", href: "#" },
  { label: "Contact", href: "#" },
];

export const heroLabels = ["Perfect Touch", "Pure Design", "Effortless Typing"];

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
