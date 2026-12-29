import type { Metadata } from "next";
import { LoadingImage as Image } from "@/components/media/MediaLoader";
import { LockIcon } from "@/components/icons/LockIcon";
import { TransitionLink } from "@/components/TransitionLink";
import { assets } from "@/lib/assets";
import { getCaseStudyBySlug } from "@/lib/case-studies";
import { projects, site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import {
  PageFooterShell,
  PageGrid,
  PageMain,
  span2of2_6of12,
} from "@/components/PageLayout";
import {
  ProjectCardParallaxFrame,
  projectCardImageMotionClass,
} from "@/components/ProjectCardParallaxFrame";
import { HomeCardReveal } from "@/components/home/HomeCardReveal";
import { HomeHero } from "@/components/home/HomeHero";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = pageMetadata({
  title: site.defaultTitle,
  description: site.description,
  path: "/",
  absoluteTitle: true,
});

const photoSrc = {
  projectCoat: assets.projectCoat,
  projectPhones: assets.projectPhones,
  projectMitte: assets.projectMitte,
  projectUciPhoto: assets.projectUciPhoto,
} as const;

type Project = (typeof projects)[number];

function imageFrameClasses() {
  return "home-project-media max-[763px]:h-[304px] min-[764px]:h-auto min-[764px]:w-full min-[764px]:aspect-[16/10]";
}

function ProjectCard(project: Project) {
  const { title, meta, imageKey, slug } = project;
  const comingSoon = "comingSoon" in project && project.comingSoon;
  const displayTitle = comingSoon
    ? title
    : (getCaseStudyBySlug(slug)?.title ?? title);
  const frameClass = imageFrameClasses();
  const href = `/work/${slug}`;
  const imageMotionClass = comingSoon
    ? "object-cover grayscale"
    : projectCardImageMotionClass;
  const wrapperClass = "flex w-full min-w-0 flex-col gap-1";

  const inner = (
    <>
      <div className="rhythm-snap">
      <ProjectCardParallaxFrame
        frameClass={frameClass}
        photo={
          <Image
            src={photoSrc[imageKey]}
            alt=""
            fill
            className={imageMotionClass}
            sizes="(max-width:763px) 100vw, (max-width:1440px) 50vw, 680px"
          />
        }
      />
      </div>
      {comingSoon ? (
        <div className="flex items-center gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-0">
            <p className="type-body-medium text-[var(--color-heading)] text-pretty">
              {displayTitle}
            </p>
            <p className="type-body">{meta}</p>
          </div>
          <LockIcon className="size-4 shrink-0 text-[var(--color-body)]" />
        </div>
      ) : (
        <div className="flex flex-col gap-0">
          <p className="type-body-medium text-[var(--color-heading)] text-pretty transition-colors group-hover:text-[var(--color-body)]">
            {displayTitle}
          </p>
          <p className="type-body">{meta}</p>
        </div>
      )}
    </>
  );

  if (comingSoon) {
    return <div className={wrapperClass}>{inner}</div>;
  }

  return (
    <TransitionLink
      href={href}
      className={`group ${wrapperClass}`}
    >
      {inner}
    </TransitionLink>
  );
}

export default function HomePage() {
  return (
    <>
      <PageMain className="pt-32 min-[1025px]:pt-48">
        <HomeHero />

        <PageGrid className="mt-8 gap-y-12">
          {projects.map((p, index) => (
            <HomeCardReveal
              key={p.id}
              index={index}
              className={span2of2_6of12}
            >
              <ProjectCard {...p} />
            </HomeCardReveal>
          ))}
        </PageGrid>
      </PageMain>
      <PageFooterShell>
        <SiteFooter />
      </PageFooterShell>
    </>
  );
}
