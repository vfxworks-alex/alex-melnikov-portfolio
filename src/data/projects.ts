export type Project = {
  id: string;
  title: string;
  category: string;
  role: string;
  tools: string[];
  description: string;
  credit?: string;
  size: "tall" | "wide" | "standard" | "full";
  poster: string;
  previewVideo?: string;
  fullVideo?: string;
  videoAspect?: "wide" | "square" | "portrait";
  /** Width / height of the clip when it is not exactly 16:9, 1:1 or 9:16. */
  mediaRatio?: number;
  tabletLate?: boolean;
};

type Series = Pick<Project, "role" | "tools" | "description" | "credit" | "fullVideo"> & {
  client: string;
};

const series = {
  disrupt: {
    client: "Sber",
    role: "Motion design, animation, compositing",
    tools: ["After Effects", "Cinema 4D"],
    description:
      "A showcase film for Sber’s Disrupt program, presenting a whole line of AI products through fast interface motion, character moments, and a tightly paced edit",
    credit:
      "My contribution was created in collaboration with the Sber team. All rights to the video production and design belong to Sber",
    fullVideo: "/media/videos/disrupt-full.mp4",
  },
  pit: {
    client: "Skale Pit",
    role: "Design, 3D, animation, compositing",
    tools: ["After Effects", "Cinema 4D"],
    description:
      "A launch film for Pit Studio, combining glossy glass 3D forms, kinetic typography, and product UI into one confident enterprise story",
    credit:
      "My contribution was created in collaboration with the Skale team. All rights to the video production and design belong to Skale",
    fullVideo: "/media/videos/pit-full.mp4",
  },
  wellspin: {
    client: "Wellspin",
    role: "Motion design, 3D, animation",
    tools: ["After Effects", "Cinema 4D"],
    description:
      "A studio film for Wellspin that walks through mobile apps, landings, and desktop products with deep space atmosphere and soft 3D device moves",
    credit: "Created for Wellspin. All rights to the video production and design belong to Wellspin",
    fullVideo: "/media/videos/wellspin-full.mp4",
  },
  dawn: {
    client: "Dawn",
    role: "Motion design, animation, compositing",
    tools: ["After Effects"],
    description:
      "A product film for Dawn, a fintech app by Moonsight, built on warm gradients, calm UI choreography, and clear money stories",
    credit:
      "My contribution was created in collaboration with the Moonsight team. All rights to the video production and design belong to Moonsight",
    fullVideo: "/media/videos/dawn-full.mp4",
  },
} satisfies Record<string, Series>;

// Every scene keeps its native 16:9 frame and runs the full width of the grid, one after
// another below the main projects.
//
// Each clip is cut exactly on the source film's scene boundaries and fades in from and out
// to its own background colour, so the loop seam is two identical frames. The poster is a
// frame from the middle of the clip, and posterTime (the middle of that frame) is where
// playback first starts, so the poster turns into motion without a jump. Later loops run
// the whole clip, fades included.
function scene(
  id: string,
  from: keyof typeof series,
  title: string,
  category: string,
  posterTime: number,
  fullVideo?: string,
): Project {
  const { client, fullVideo: filmVideo, ...info } = series[from];

  return {
    ...info,
    id,
    title: `${client}: ${title}`,
    category,
    size: "full",
    videoAspect: "wide",
    poster: `/media/posters/projects/video-frames/${id}.webp`,
    previewVideo: `/media/videos/${id}.mp4#t=${posterTime}`,
    fullVideo: fullVideo ?? filmVideo,
  };
}

const moreProjects: Project[] = [
  scene("disrupt-logo", "disrupt", "Title", "Logo Animation", 3.0167),
  scene("pit-enterprise", "pit", "Enterprise", "3D Product Film", 2.5167),
  scene("wellspin-keyboard", "wellspin", "Devices", "3D Motion", 4.0167),
  scene("dawn-cards", "dawn", "One Place", "UI Motion", 1.8083),
  scene("dawn-card", "dawn", "Card", "3D Motion", 3.3167, "/media/videos/dawn-card-full.mp4"),
  scene("pit-glass", "pit", "Co Pilot", "3D Motion", 3.2167),
  scene("wellspin-intro", "wellspin", "Intro", "3D Motion", 4.0167),
  scene("wellspin-wafer", "wellspin", "Wafer", "Web Motion", 1.65),
  scene("dawn-palette", "dawn", "Palette", "Motion System", 2.975),
];

// The order is tuned so the grid columns end level before the full-width scenes start.
// Desktop, three columns: the wide cards stack over the two left columns with two portraits
// under each, and 4roll (a little taller than 9:16) plus all five squares fill the right
// column, which CSS draws slightly narrower to close the gap. Tablet, two columns: cards
// marked tabletLate move after the others, which leaves 4roll and the squares on the left
// and the four portraits on the right. The column widths in styles.css are worked out from
// this order, so moving a card or changing its shape means working them out again.
const baseProjects: Project[] = [
  {
    id: "final-render",
    title: "Pixel Point: Flux\u00a02 Explainer",
    category: "Product Explainer",
    role: "Motion design, animation, compositing — studio collaboration",
    tools: ["After Effects"],
    description:
      "A product explainer for Flux 2, shaped around cinematic pacing, layered transitions, and a polished final-grade finish",
    credit:
      "My contribution was created in collaboration with other members of the Pixel Point studio team. All rights to the video production and design belong to Pixel Point",
    size: "wide",
    poster: "/media/posters/projects/final-render.webp",
    previewVideo: "/media/videos/final-render-preview.mp4",
    fullVideo: "/media/videos/final-render-full.mp4",
    videoAspect: "wide",
  },
  {
    id: "comp-4",
    title: "Skale: Cortex",
    category: "Product Explainer",
    role: "Design, animation, compositing",
    tools: ["After Effects"],
    description:
      "A product explainer for Skale Cortex, built around clear visual storytelling, controlled pacing, and a precise motion language",
    credit:
      "My contribution was created in collaboration with the Skale team. All rights to the video production and design belong to Skale",
    size: "wide",
    poster: "/media/posters/projects/comp-4.webp",
    previewVideo: "/media/videos/comp-4-preview.mp4",
    fullVideo: "/media/videos/comp-4-full.mp4",
    videoAspect: "wide",
  },
  {
    id: "smart-speaker",
    title: "Smart Speaker",
    category: "3D Product Animation",
    role: "Direction, animation, lighting",
    tools: ["After Effects", "Cinema 4D"],
    description:
      "A compact launch loop built around product scale, soft reflections, and a calm camera move that makes the object feel tangible",
    size: "wide",
    poster: "/media/posters/projects/video-frames/smart-speaker.webp",
    previewVideo: "/media/videos/smart-speaker.mp4",
    fullVideo: "/media/videos/smart-speaker-full.mp4",
    videoAspect: "wide",
  },
  {
    id: "fs",
    title: "4roll",
    category: "Motion Identity",
    role: "Direction, animation",
    tools: ["After Effects"],
    description:
      "A short identity sequence shaped for fast recognition, sharp transitions, and repeat viewing",
    size: "tall",
    poster: "/media/posters/projects/video-frames/fs.webp",
    previewVideo: "/media/videos/fs.mp4",
    fullVideo: "/media/videos/fs-full.mp4",
    videoAspect: "portrait",
    mediaRatio: 720 / 1560,
  },
  {
    id: "camera",
    title: "CCTV",
    category: "3D Branding",
    role: "Animation, lighting, edit",
    tools: ["After Effects", "Cinema 4D"],
    description:
      "A clean product sequence focused on lens geometry, material contrast, and restrained motion for a premium hardware read",
    size: "standard",
    poster: "/media/posters/projects/video-frames/camera.webp",
    previewVideo: "/media/videos/camera.mp4",
    fullVideo: "/media/videos/camera-full.mp4",
    videoAspect: "square",
    tabletLate: true,
  },
  {
    id: "button",
    title: "Button",
    category: "Micro Product Motion",
    role: "Motion design, rendering",
    tools: ["Cinema 4D", "After Effects"],
    description:
      "A short tactile study that sells click, pressure, and surface detail through timing rather than noise",
    size: "standard",
    poster: "/media/posters/projects/video-frames/button.webp",
    previewVideo: "/media/videos/button.mp4",
    fullVideo: "/media/videos/button-full.mp4",
    videoAspect: "square",
    tabletLate: true,
  },
  {
    id: "stash",
    title: "Stash",
    category: "Brand Motion",
    role: "Motion design, adaptation",
    tools: ["After Effects", "Photoshop"],
    description:
      "A compact brand animation package with bold timing, simple staging, and enough contrast to survive small placements",
    size: "tall",
    poster: "/media/posters/projects/video-frames/stash.webp",
    previewVideo: "/media/videos/stash.mp4",
    fullVideo: "/media/videos/stash-full.mp4",
    videoAspect: "portrait",
  },
  {
    id: "ae-circle",
    title: "Shape Play",
    category: "After Effects Loop",
    role: "Animation, compositing",
    tools: ["After Effects"],
    description:
      "A clean circular motion experiment with loopable timing and simple high-contrast composition",
    size: "tall",
    poster: "/media/posters/projects/video-frames/ae-circle.webp",
    previewVideo: "/media/videos/ae-circle.mp4",
    fullVideo: "/media/videos/ae-circle-full.mp4",
    videoAspect: "portrait",
  },
  {
    id: "blue",
    title: "Blue System",
    category: "Abstract Motion",
    role: "Look development, animation",
    tools: ["After Effects", "Cinema 4D"],
    description:
      "A visual direction pass using blue light, graphic movement, and a simple loop structure for social and web placement",
    size: "standard",
    poster: "/media/posters/projects/video-frames/blue.webp",
    previewVideo: "/media/videos/blue.mp4",
    fullVideo: "/media/videos/blue-full.mp4",
    videoAspect: "square",
  },
  {
    id: "zjglka",
    title: "Lighter",
    category: "Kinetic Study",
    role: "Design, animation",
    tools: ["After Effects", "Photoshop"],
    description:
      "A graphic motion study built around fast cuts, hard edges, and a controlled visual rhythm",
    size: "standard",
    poster: "/media/posters/projects/video-frames/zjglka.webp",
    previewVideo: "/media/videos/zjglka.mp4",
    fullVideo: "/media/videos/zjglka-full.mp4",
    videoAspect: "square",
  },
  {
    id: "fff",
    title: "PixPop",
    category: "Vertical Motion Film",
    role: "Design, animation, compositing",
    tools: ["After Effects"],
    description:
      "A vertical motion piece built around fast visual progression, bold composition, and a tightly controlled edit",
    size: "tall",
    poster: "/media/posters/projects/fff.webp",
    previewVideo: "/media/videos/fff-preview.mp4",
    fullVideo: "/media/videos/fff-full.mp4",
    videoAspect: "portrait",
    tabletLate: true,
  },
  {
    id: "keyboard",
    title: "Keyboard",
    category: "Product Animation",
    role: "3D animation, compositing",
    tools: ["After Effects", "Cinema 4D"],
    description:
      "A hardware-focused loop with macro surfaces, key travel, and rhythmic timing designed for an immediate visual impact",
    size: "tall",
    poster: "/media/posters/projects/video-frames/keyboard.webp",
    previewVideo: "/media/videos/keyboard.mp4",
    fullVideo: "/media/videos/keyboard-full.mp4",
    videoAspect: "portrait",
  },
  {
    id: "all-widgets",
    title: "Widgets",
    category: "UI Motion",
    role: "Design, animation, compositing",
    tools: ["After Effects", "Figma"],
    description:
      "A modular interface-motion study that brings a complete widget system together through precise rhythm and transitions",
    size: "standard",
    poster: "/media/posters/projects/all-widgets.webp",
    previewVideo: "/media/videos/all-widgets-preview.mp4",
    fullVideo: "/media/videos/all-widgets-full.mp4",
    videoAspect: "square",
    tabletLate: true,
  },
];

export const projects: Project[] = [...baseProjects, ...moreProjects];

// Small 16:10 crop of the poster for the project rail in the viewer.
// 720p copies of the heaviest films (public/media/videos/*-mobile.mp4) for phones and slow or
// data-saving connections.
const MOBILE_FILMS = ["comp-4", "dawn", "disrupt", "final-render", "pit", "smart-speaker", "wellspin", "fff"];

export const filmFor = (project: Project) => {
  const film = project.fullVideo ?? project.previewVideo;
  if (!film || typeof window === "undefined") return film;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } })
    .connection;
  const light =
    window.matchMedia("(max-width: 780px)").matches ||
    connection?.saveData === true ||
    /(^|-)2g|3g/.test(connection?.effectiveType ?? "");
  const name = film.match(/([^/]+)-full\.mp4$/)?.[1];
  return light && name && MOBILE_FILMS.includes(name) ? film.replace("-full.mp4", "-mobile.mp4") : film;
};

// 640px-wide copies of the posters for small cards and 1x screens (public/media/posters/sm).
export const smallPosterFor = (project: Project) =>
  project.poster.replace("posters/projects/video-frames/", "posters/sm/").replace("posters/projects/", "posters/sm/");

export const thumbFor = (project: Project) => `/media/posters/thumbs/${project.id}.webp`;
