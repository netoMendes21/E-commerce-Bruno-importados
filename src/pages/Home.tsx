import { ArrowRight } from "lucide-react";
import { HeroBanner } from "../components/home/HeroBanner";
import { ShirtShowcase } from "../components/home/ShirtShowcase";
import { ShirtVideos } from "../components/home/ShirtVideos";
import { CollectionPage, type ShowcaseProps } from "./Collection";

export function HomePage() {
  return <CollectionPage Banner={HeroBanner} Showcase={HomeHighlights} />;
}

function HomeHighlights(props: ShowcaseProps) {
  return (
    <>
      <ShirtShowcase {...props} />
      <a className="button-primary collection-link" href="colecao.html">
        Nossa coleção <ArrowRight size={20} />
      </a>
      <ShirtVideos />
    </>
  );
}
