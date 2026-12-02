import type { ServiceIconName } from "../components/ServiceIcon";

export const profile = {
  name: "Alex Melnikov",
  role: "Motion Designer & 3D Artist",
  availability: "Available for projects",
  timezone: "Bangkok time, UTC+7",
  email: "vfxworks.alex@gmail.com",
  phone: "+1 929 555 0184",
  location: "Bangkok / Remote · UTC+7",
  avatar: "/media/avatar/alex-melnikov.webp",
  about:
    "I create product films, interface animation, and graphic-led visual systems for brands, studios, and digital products",
  stats: [
    { value: "4+", label: "Years of experience" },
    { value: "10+", label: "Teams trust me with their motion" },
    { value: "Pro", label: "High-end workstation workflow" },
    { value: "4K", label: "Fast, delivery-ready rendering" },
  ],
};

export const clients = [
  { name: "Ojingo", logo: "/media/logos/clients/ojingo.png", invertOnDark: true },
  { name: "MTS", logo: "/media/logos/clients/mts.png" },
  { name: "VK", logo: "/media/logos/clients/vk.png" },
  { name: "Sber", logo: "/media/logos/clients/sber.png" },
  { name: "Endy", logo: "/media/logos/clients/endy.png", invertOnDark: true },
  { name: "Wellspin", logo: "/media/logos/clients/wellspin.png" },
  { name: "Pixel Point", logo: "/media/logos/clients/pixel-point.png", invertOnDark: true },
  { name: "Wonder Family", logo: "/media/logos/clients/wonder-family.png" },
  { name: "Scale", logo: "/media/logos/clients/scale.png" },
  { name: "Moonsight", logo: "/media/logos/clients/moonsight.png" },
];

export const services: { title: string; icon: ServiceIconName; description: string }[] = [
  {
    title: "Motion Design",
    icon: "motion",
    description: "Launch films, social systems, and campaign motion with a clear visual rhythm",
  },
  {
    title: "3D Animation",
    icon: "3d",
    description: "Product-focused 3D scenes, materials, lighting, and camera choreography",
  },
  {
    title: "Product Animation",
    icon: "product",
    description: "Short explainers and hero sequences that make software and hardware feel tangible",
  },
  {
    title: "UI Motion",
    icon: "ui",
    description: "Interaction principles, micro-animations, and motion specs for product teams",
  },
  {
    title: "Brand Films",
    icon: "film",
    description: "Editorial moving-image pieces for identity launches, events, and campaigns",
  },
  {
    title: "Art Direction",
    icon: "direction",
    description: "Look development, storyboards, motion language, and production guidance",
  },
];

// tint is the tool's brand colour; it only tints the chip's background glow.
export const stack = [
  { name: "After Effects", icon: "/media/icons/software/after-effects.svg", tint: "#9999ff" },
  { name: "Cinema 4D", icon: "/media/icons/software/cinema-4d.svg", tint: "#3d6bff" },
  { name: "Figma", icon: "/media/icons/software/figma.svg", tint: "#a259ff" },
  { name: "Rive", icon: "/media/icons/software/rive.svg", tint: "#8a8a8a", invertOnDark: true },
  { name: "Codex", icon: "/media/icons/software/codex.svg", tint: "#10a37f", invertOnDark: true },
  { name: "Three.js", icon: "/media/icons/software/three-js.svg", tint: "#5b8def", invertOnDark: true },
];

export const claudeTool = {
  name: "Claude",
  icon: "/media/icons/software/claude.svg",
  tint: "#d97757",
};

export const stackDescription =
  "After Effects and Cinema 4D are at the core of my work. I also use Midjourney and Kling for AI-powered image and video generation, with Claude for AI-assisted coding as an additional tool for creative experiments";

export const experience = [
  {
    company: "Pixel Point",
    role: "3D Artist & Motion Designer",
    years: "2025–Present",
    description: "Creating 3D and motion work for product, brand, and digital experiences",
  },
  {
    company: "MTS Digital",
    role: "Motion Designer",
    years: "2023–2025",
    description: "Designed and animated visual content for digital products and communications",
  },
  {
    company: "Self-contractor",
    role: "Motion Designer & 3D Artist",
    years: "Before 2023",
    description: "Delivered motion design and 3D projects for independent clients and studios",
  },
];

export const testimonials = [
  {
    name: "Mark Vassilevskiy",
    role: "CEO, Skale",
    quote:
      "Really glad to be working with Alex. We’ve already shipped a couple of projects together, and both came together fast",
    avatar: "/media/avatar/mark-vassilevskiy.png",
  },
  {
    name: "Creative Mints",
    role: "Graphic Designer",
    quote:
      "Had the pleasure of working with Alex. Everything went smoothly, and I’m really happy with the final outcome",
    avatar: "/media/avatar/creative-mints.jpg",
  },
  {
    name: "Michael Bogdanovich",
    role: "Art Director, MTS Digital",
    quote:
      "We worked closely with Alex to build a motion system for the product. He brought clarity, consistency, and a strong visual rhythm to every interaction",
    avatar: "/media/avatar/michael-bogdanovich.png",
  },
  {
    name: "Susanna S.",
    role: "CPO, VK ID",
    quote: "Fast, thoughtful, and visually exact. Our team really appreciated your work!",
    avatar: "/media/avatar/susanna-s.png",
  },
];

export const email = "vfxworks.alex@gmail.com";
export const emailHref = `mailto:${email}?subject=${encodeURIComponent("Project inquiry")}`;

export const contacts = [
  { label: "X", value: "@vfx_alex_", href: "https://x.com/vfx_alex_", icon: "x" },
  { label: "Telegram", value: "@AlexMlnkv", href: "https://t.me/AlexMlnkv", icon: "telegram" },
] as const;

export const contactIntro =
  "I’ll gladly work on your project as well! Contact me at vfxworks.alex@gmail.com for project inquiries";
