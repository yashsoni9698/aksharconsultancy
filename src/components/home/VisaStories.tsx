import { StoriesPreview } from "@/components/gallery/StoriesPreview";
import { ViewAllStories } from "@/components/gallery/ViewAllStories";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getStories } from "@/lib/content";

export async function VisaStories() {
  const stories = await getStories(5);
  if (!stories.length) return null;
  return (
    <section id="visa-success-stories" className="section scroll-mt-0">
      <div className="wrap">
        <SectionHeading
          title="Visa Success Stories"
          text="Every successful visa is a new beginning, a new opportunity, and another dream brought to life."
          action={<ViewAllStories />}
        />
        <div className="mt-14 lg:mt-16">
          <StoriesPreview stories={stories} />
        </div>
      </div>
    </section>
  );
}
