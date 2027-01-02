export type Project = {
  name: string;
  image: string;
  liveUrl: string;
  services: string[];
  typeface: string;
  brief: string;
  colors: string[];
  tags: string[];
};

export const PROJECTS: Project[] = [
  {
    name: "ONYX",
    image: "/projects/onyx.jpg",
    liveUrl: "https://onyxstore-mugisteve80-8148s-projects.vercel.app/",
    services: ["UX/UI Design", "Site Architecture"],
    typeface: "TBC",
    brief:
      "A minimalist fashion store built around an oversized wordmark and a bold two-colour look.",
    colors: ["#CA0000", "#F2E8DF", "#000000"],
    tags: ["minimal", "fashion", "bold", "e-commerce"],
  },
  {
    name: "LUEUR",
    image: "/projects/lueur.jpg",
    liveUrl: "https://leur-brown.vercel.app/",
    services: ["Web Design", "UX/UI Design"],
    typeface: "TBC",
    brief:
      "A calm skincare store with product pages, an ingredients page and a cart, led by full-screen photography.",
    colors: ["#1F4A75", "#B77A4B", "#E9E6E1"],
    tags: ["calm", "skincare", "editorial", "e-commerce"],
  },
  {
    name: "BITE HOUSE",
    image: "/projects/bitehouse.jpg",
    liveUrl: "https://bite-house-psi.vercel.app/",
    services: ["Web Design", "Web Development"],
    typeface: "TBC",
    brief:
      "A concept burger bar site with a playful hero, floating ingredients and a scrolling menu.",
    colors: ["#B3123A", "#F2EDE0", "#FDBB12"],
    tags: ["playful", "food", "colourful", "animated"],
  },
];
