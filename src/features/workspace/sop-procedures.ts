import {
  BookOpen,
  Clapperboard,
  Code2,
  Handshake,
  Megaphone,
  Newspaper,
  Palette,
  type LucideIcon,
} from "lucide-react";

export interface SopProcedure {
  id: string;
  title: string;
  role: string;
  fileName: string;
  icon: LucideIcon;
}

export const SOP_PROCEDURES: readonly SopProcedure[] = [
  {
    id: "ads-handler",
    title: "Ads Handler",
    role: "Ads Handler",
    fileName: "Ads_Handler_Guide.pdf",
    icon: Megaphone,
  },
  {
    id: "bde",
    title: "BDE",
    role: "BDE",
    fileName: "Telemarketing_Executive_Guide.pdf",
    icon: Handshake,
  },
  {
    id: "designer",
    title: "Designer",
    role: "Designer",
    fileName: "Poster_Design_Strategies_Guide.pdf",
    icon: Palette,
  },
  {
    id: "field-marketing",
    title: "Field Marketing",
    role: "Field Marketing",
    fileName: "Field_Marketing_Executive_Guide.pdf",
    icon: BookOpen,
  },
  {
    id: "graphic-designer",
    title: "Graphic Designer",
    role: "Graphic Designer",
    fileName: "Graphic_Designer_Guide.pdf",
    icon: Palette,
  },
  {
    id: "page-handler",
    title: "Page Handler",
    role: "Page Handler",
    fileName: "Page_Handler_Guide.pdf",
    icon: Newspaper,
  },
  {
    id: "software-developer",
    title: "Software Developer",
    role: "Software Developer",
    fileName: "Software_Developer_Guide.pdf",
    icon: Code2,
  },
  {
    id: "video-editor",
    title: "Video Editor",
    role: "Video Editor",
    fileName: "Video_Editor_Guide.pdf",
    icon: Clapperboard,
  },
  {
    id: "video-grapher",
    title: "Video Grapher",
    role: "Video Grapher",
    fileName: "Videographer_Guide.pdf",
    icon: Clapperboard,
  },
  {
    id: "web-designer",
    title: "Web Designer",
    role: "Web Designer",
    fileName: "Website_Designer_Guide.pdf",
    icon: Palette,
  },
] as const;
