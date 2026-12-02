import type { ServiceIconName } from "../components/ServiceIcon";

export const profile = {
  name: "Alex Melnikov",
  role: "Motion Designer & 3D Artist",
  availability: "Available",
  timezone: "UTC+7",
  email: "vfxworks.alex@gmail.com",
  phone: "+1 929 555 0184",
  location: "Bangkok / Remote · UTC+7",
  avatar: "/media/avatar/alex-melnikov.webp",
  avatarVideo: "/media/avatar/alex-melnikov-loop.mp4",
  avatarPoster: "/media/avatar/alex-melnikov-loop-poster.webp",
  about:
    "Motion designer and 3D artist making product films and UI animation for teams like Sber and Pixel Point",
  stats: [
    { value: "4+", label: "Years of experience" },
    { value: "10+", label: "Teams trust me with their motion" },
    { value: "Pro", label: "High-end workstation workflow" },
    { value: "4K", label: "Fast, delivery-ready rendering" },
  ],
};

export const clients = [
  { name: "Ojingo", logo: "/media/logos/clients/ojingo.svg", width: 60, height: 75, invertOnDark: true },
  { name: "MTS", logo: "/media/logos/clients/mts.png", width: 70, height: 68 },
  { name: "VK", logo: "/media/logos/clients/vk.png", width: 70, height: 70 },
  { name: "Sber", logo: "/media/logos/clients/sber.png", width: 67, height: 68 },
  { name: "Endy", logo: "/media/logos/clients/endy.png", width: 194, height: 47, wordmark: true, invertOnDark: true },
  { name: "Wellspin", logo: "/media/logos/clients/wellspin.svg", width: 142, height: 142, invertOnDark: true },
  { name: "Pixel Point", logo: "/media/logos/clients/pixel-point.svg", width: 832, height: 832, invertOnDark: true },
  { name: "Wonder Family", logo: "/media/logos/clients/wonder-family.png", width: 78, height: 78 },
  { name: "Skale", logo: "/media/logos/clients/skale.webp", width: 471, height: 120, wordmark: true },
  { name: "Moonsight", logo: "/media/logos/clients/moonsight.svg", width: 193, height: 49, wordmark: true, invertOnDark: true },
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
  "After Effects and Cinema 4D are my core tools. Midjourney and Kling cover AI image and video, and Claude helps me code experiments";

export const experience: {
  company: string;
  role: string;
  years: string;
  description: string;
  logo?: string;
  invertOnDark?: boolean;
  current?: boolean;
}[] = [
  {
    company: "Pixel Point",
    role: "3D Artist & Motion Designer",
    years: "2025–Present",
    logo: "/media/logos/clients/pixel-point.svg",
    invertOnDark: true,
    current: true,
    description: "I make 3D and motion work with the studio team, including the Flux 2 product explainer",
  },
  {
    company: "MTS Digital",
    role: "Motion Designer",
    years: "2023–2025",
    logo: "/media/logos/clients/mts.png",
    description: "I designed and animated visuals for MTS digital products and company communications",
  },
  {
    company: "Freelance",
    role: "Motion Designer & 3D Artist",
    years: "Before 2023",
    description: "I worked directly with clients and with studios on motion and 3D projects",
  },
];

export const testimonials = [
  {
    name: "Mark Vassilevskiy",
    role: "CEO, Skale",
    quote:
      "Really glad to be working with Alex. We’ve already shipped a couple of projects together, and both came together fast",
    avatar: "/media/avatar/mark-vassilevskiy.webp",
  },
  {
    name: "Creative Mints",
    role: "Graphic Designer",
    quote:
      "Had the pleasure of working with Alex. Everything went smoothly, and I’m really happy with the final outcome",
    avatar: "/media/avatar/creative-mints.webp",
  },
  {
    name: "Michael Bogdanovich",
    role: "Art Director, MTS Digital",
    quote:
      "We worked closely with Alex to build a motion system for the product. He brought clarity, consistency, and a strong visual rhythm to every interaction",
    avatar: "/media/avatar/michael-bogdanovich.webp",
  },
  {
    name: "Susanna S.",
    role: "CPO, VK ID",
    quote: "Fast, thoughtful, and visually exact. Our team really appreciated your work!",
    avatar: "/media/avatar/susanna-s.webp",
  },
];

export const email = "vfxworks.alex@gmail.com";
export const emailHref = `mailto:${email}?subject=${encodeURIComponent("Project inquiry")}`;

export const contacts = [
  { label: "X", value: "@vfx_alex_", href: "https://x.com/vfx_alex_", icon: "x" },
  { label: "Telegram", value: "@AlexMlnkv", href: "https://t.me/AlexMlnkv", icon: "telegram" },
] as const;

export const contactIntro =
  "Have a project in mind? Email me, or find me on X and Telegram";
