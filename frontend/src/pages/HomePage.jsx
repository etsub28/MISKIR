import { Link } from 'react-router-dom';
import Masthead from '../components/Masthead.jsx';
import ArticleCard from '../components/ArticleCard.jsx';

const TOP_NOTES = [
  {
    id: 'latest-stories',
    section: 'Skincare',
    title: 'Glass Skin: The Routine Behind the Glow',
    summary:
      'Dermatologists break down the layering technique — essence, serum, moisturizer — that gives glass skin its signature shine.',
    imageSrc: '/images/top-1.jpg',
  },
  {
    id: 'digital-life',
    section: 'Celebrity',
    title: 'Inside a Star\u2019s Red Carpet Prep',
    summary:
      'From 4 a.m. call times to sheet masks in the limo, a look at how celebrities get camera-ready in hours.',
    imageSrc: '/images/top-2.jpg',
  },
  {
    id: 'voices',
    section: 'Celebrity',
    title: 'Celebrity Hairstylists Share Fall Trends',
    summary:
      'The stylists behind the biggest names predict the cuts, colors, and textures dominating the season.',
    imageSrc: '/images/top-3.jpg',
  },
];

const FEATURED_SECTIONS = [
  {
    id: 'community',
    section: 'Skincare',
    title: 'The 10-Step Routine, Explained',
    summary:
      'Not all ten steps are essential — here is how to build a realistic regimen that actually works for your skin type.',
    imageSrc: '/images/card-1.jpg',
    actionLabel: 'Read more',
    actionTo: '/support',
  },
  {
    id: 'digital-life-card',
    section: 'Celebrity',
    title: 'How Celebrities Prep for Awards Season',
    summary:
      ' Trainers, glam teams, and strict timelines — inside the machine that produces flawless red carpet moments.',
    imageSrc: '/images/card-2.jpg',
    actionLabel: 'Read more',
    actionTo: '/support',
  },
  {
    id: 'rights-resources',
    section: 'Skincare',
    title: 'Ingredients Worth Knowing',
    summary:
      'Retinol, niacinamide, vitamin C, and SPF — what each one does, who should use it, and how to layer them safely.',
    imageSrc: '/images/card-3.jpg',
    actionLabel: 'Read more',
    actionTo: '/support',
  },
  {
    id: 'editorial',
    section: 'Celebrity',
    title: 'Celebrity Style Roundup',
    summary:
      'This week\u2019s best fashion and beauty moments from the stars, from street style to showroom selfies.',
    imageSrc: '/images/card-4.jpg',
    actionLabel: 'Read more',
    actionTo: '/support',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917]">
      <Masthead
        brandTitle="Mikir"
        brandSubtitle="Beauty. Celebrity. Style."
        showAccountButton={false}
      />

      <main className="mx-auto max-w-6xl px-4 py-6">
        {/* Hero + Top Stories column */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="overflow-hidden rounded-lg border border-[#E5DDD0] bg-[#EAE2E0] lg:col-span-2">
            <div className="grid grid-cols-1 items-stretch md:grid-cols-5">
              <div className="flex flex-col justify-center space-y-4 p-6 sm:p-8 md:col-span-3">
                <span className="inline-block w-fit rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#73223A]">
                  Featured Story
                </span>
                <h1 className="font-serif text-3xl font-bold leading-tight text-[#1C1917] sm:text-4xl">
                  Glass Skin &amp; Red-Carpet Secrets: Beauty and Celebrity Stories
                </h1>
                <p className="text-sm leading-relaxed text-[#5C554E]">
                  Your daily dose of skincare routines, celebrity beauty secrets, and style
                  inspiration — from glass-skin regimens to red-carpet glam.
                </p>
                <div className="pt-1">
                  <Link
                    to="/support"
                    className="inline-flex min-h-11 items-center rounded-md bg-[#73223A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5B192D]"
                  >
                    Read More →
                  </Link>
                </div>
              </div>

              <div className="relative min-h-[220px] md:col-span-2">
                <img
                  src="/images/hero.jpg"
                  alt="Editorial feature portrait"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
          </div>

          <aside aria-label="Top stories" className="rounded-lg border border-[#E5DDD0] bg-white p-5">
            <div className="border-b border-[#EAE2D6] pb-2">
              <h2 className="inline-block border-b-2 border-[#73223A] pb-2 font-serif text-xl font-bold text-[#1C1917]">
                Top Stories
              </h2>
            </div>

            <div className="mt-4 divide-y divide-[#EFEAE2]">
              {TOP_NOTES.map((note) => (
                <article key={note.id} id={note.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start gap-3">
                    <img
                      src={note.imageSrc}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-md border border-[#E5DDD0] object-cover"
                    />
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#73223A]">
                        {note.section}
                      </span>
                      <h3 className="mt-0.5 font-serif text-sm font-bold leading-snug text-[#1C1917]">
                        {note.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#6E675F]">{note.summary}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </aside>
        </section>

        {/* Bottom 4 cards */}
        <section
          aria-label="Featured sections"
          className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {FEATURED_SECTIONS.map((item) => (
            <ArticleCard
              key={item.id}
              id={item.id}
              section={item.section}
              title={item.title}
              summary={item.summary}
              imageSrc={item.imageSrc}
              imageAlt={`${item.section} story illustration`}
              actionLabel={item.actionLabel}
              actionTo={item.actionTo}
            />
          ))}

        </section>
      </main>

      <footer className="mx-auto mt-10 max-w-6xl border-t border-[#E5DDD0] px-4 py-6 text-xs text-[#6E675F]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>Mikir — News Portal</span>
          <div className="flex flex-wrap gap-5">
            <Link to="/support" className="inline-flex min-h-11 items-center hover:text-[#73223A] hover:underline">
              Support Directory
            </Link>
            <Link to="/privacy" className="inline-flex min-h-11 items-center hover:text-[#73223A] hover:underline">
              Privacy Note
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
