import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background px-6 py-12 text-primary-text-color sm:px-10 md:py-16">
      <div className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-6xl flex-col justify-between">
        <Link
          to="/"
          className="w-fit text-lg font-semibold text-accent focus-visible:rounded-sm"
          aria-label="TAHAK home"
        >
          TAHAK
        </Link>

        <section className="max-w-3xl py-20" aria-labelledby="not-found-title">
          <p className="mb-3 text-sm text-primary">Page not found</p>
          <p className="font-primary-title text-[clamp(7rem,24vw,16rem)] leading-[0.82] text-accent" aria-hidden="true">
            404
          </p>
          <h1 id="not-found-title" className="mt-10 max-w-2xl break-words font-primary-title text-3xl font-normal leading-tight text-accent sm:text-5xl">
            This path has come to an end.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-primary-text-color/80 sm:text-lg">
            This page isn’t here. Return to TAHAK to find your way.
          </p>
          <Link
            to="/"
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-7 text-base font-semibold text-white transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            Go to home
          </Link>
        </section>

        <p className="border-t border-border pt-5 text-sm text-primary-text-color/70">
          Tahanan sa Kalikasan
        </p>
      </div>
    </main>
  );
}
