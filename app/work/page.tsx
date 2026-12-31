import type { Metadata } from "next";
import WorkGallery from "../components/work-gallery";

export const metadata: Metadata = {
  title: "Selected Work — Steve Mugi",
  description: "A selection of projects by Steve Mugi, creative developer.",
};

export default function WorkPage() {
  return <WorkGallery />;
}
