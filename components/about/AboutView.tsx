import { AboutEmploymentHistory } from "@/components/about/AboutEmploymentHistory";
import { AboutHero } from "@/components/about/AboutHero";
import { ContactForm } from "@/components/about/ContactForm";
import {
  InspirationGallery,
  InspirationGalleryCard,
} from "@/components/about/InspirationGallery";
import { InspirationQuote } from "@/components/about/InspirationQuote";
import { TextReveal } from "@/components/TextReveal";
import { PageGrid } from "@/components/PageLayout";
import { about } from "@/lib/about";

export function AboutView() {
  return (
    <div className="flex flex-col gap-page">
      <div className="flex flex-col gap-page max-[763px]:gap-chapter">
        <AboutHero />
        <AboutEmploymentHistory />
      </div>

      <section className="about-inspiration relative left-1/2 flex w-screen max-w-[100vw] -translate-x-1/2 flex-col bg-[var(--neutral-900)] pt-page pb-page">
        <div className="mx-auto flex w-full max-w-[var(--page-max)] flex-col gap-page px-[var(--page-pad-x-sm)] min-[764px]:px-[var(--page-pad-x)]">
          <PageGrid>
            <InspirationQuote>{about.inspiration.quote}</InspirationQuote>
          </PageGrid>
          <PageGrid>
            <div className="col-span-2 flex flex-col gap-4 min-[764px]:col-span-12">
              <TextReveal
                text={about.inspiration.galleryLabel}
                className="type-label text-[var(--color-primitives-white)]"
              />
              <InspirationGallery>
                {about.inspiration.galleryItems.map((item) => (
                  <div key={item.label} className="rhythm-snap">
                    <InspirationGalleryCard
                      label={item.label}
                      videoSrc={item.videoSrc}
                      href={item.href}
                    />
                  </div>
                ))}
              </InspirationGallery>
            </div>
          </PageGrid>
        </div>
      </section>

      <section className="flex flex-col gap-section">
        <PageGrid>
          <h2 className="col-span-2 type-h2 w-full text-pretty text-[var(--color-heading)] min-[764px]:col-span-7 min-[764px]:col-start-5">
            {about.contact.headline}
          </h2>
        </PageGrid>

        <PageGrid className="gap-y-section min-[764px]:items-start min-[764px]:gap-y-0">
          <div className="col-span-2 order-2 flex flex-col gap-4 min-[764px]:order-1 min-[764px]:col-span-4 min-[764px]:col-start-1">
            <p className="type-label text-[var(--color-heading)]">
              {about.contact.location}
            </p>
            <a
              href={`tel:${about.contact.phone.replace(/\s/g, "")}`}
              className="type-label text-[var(--color-heading)] transition-opacity duration-200 hover:opacity-70"
            >
              {about.contact.phone}
            </a>
            <a
              href={`mailto:${about.contact.email}`}
              className="type-label text-[var(--color-heading)] transition-opacity duration-200 hover:opacity-70"
            >
              {about.contact.email}
            </a>
          </div>

          <div className="col-span-2 order-1 min-[764px]:order-2 min-[764px]:col-span-7 min-[764px]:col-start-5">
            <ContactForm />
          </div>
        </PageGrid>
      </section>
    </div>
  );
}
