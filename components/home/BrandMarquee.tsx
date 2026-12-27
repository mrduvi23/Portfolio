import "./home-hero.css";

const BRANDS = [
  {
    name: "Inditex",
    src: "/brands/inditex.svg",
    width: 118.154,
    height: 24,
  },
  {
    name: "CBRE",
    src: "/brands/cbre.svg",
    width: 101.016,
    height: 24,
  },
  {
    name: "Acciona",
    src: "/brands/acciona.svg",
    width: 128.416,
    height: 55,
  },
  {
    name: "Aena",
    src: "/brands/aena.svg",
    width: 130.984,
    height: 56,
  },
  {
    name: "Grupo HLA",
    src: "/brands/grupo-hla.svg",
    width: 89.363,
    height: 41,
  },
] as const;

/** Repeat the five-logo set so each half of the track is wider than the desktop frame. */
const BRAND_SEQUENCE = [...BRANDS, ...BRANDS] as const;

function BrandLogo({
  name,
  src,
  width,
  height,
  decorative = false,
}: {
  name: string;
  src: string;
  width: number;
  height: number;
  decorative?: boolean;
}) {
  return (
    <span
      className="home-brand-marquee__logo"
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative ? true : undefined}
      style={{
        width,
        height,
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
      }}
    />
  );
}

function BrandGroup({ decorative = false }: { decorative?: boolean }) {
  return (
    <div className="home-brand-marquee__group" aria-hidden={decorative || undefined}>
      {BRAND_SEQUENCE.map((brand, index) => (
        <BrandLogo
          key={`${brand.name}-${index}`}
          {...brand}
          decorative={decorative || index >= BRANDS.length}
        />
      ))}
    </div>
  );
}

export function BrandMarquee() {
  return (
    <div
      className="home-brand-marquee text-[var(--color-primitives-grey-80)]"
      aria-label="Brands David has worked with: Inditex, CBRE, Acciona, Aena, Grupo HLA"
    >
      <div className="home-brand-marquee__fade home-brand-marquee__fade--left" />
      <div className="home-brand-marquee__fade home-brand-marquee__fade--right" />
      <div className="home-brand-marquee__track">
        <BrandGroup />
        <BrandGroup decorative />
      </div>
    </div>
  );
}
