import Link from "next/link";

export const metadata = { title: "Privacy policy | Liner Notes" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-5">
      <h1 className="text-3xl">Privacy policy</h1>
      <p className="text-muted">Last updated Dec 6, 2026</p>
      <p>
        Liner Notes is a class project. It is not a business and nothing here gets sold or shared with anyone. This
        page explains what the site keeps about you and who can see it.
      </p>
      <section>
        <h2 className="mb-2 text-xl">What we store</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>The things you type when you sign up: username, password, name and email.</li>
          <li>Anything you add to your profile later, like a phone number or a bio.</li>
          <li>The notes you write, the albums you save, the crates you make and who you follow.</li>
        </ul>
      </section>
      <section>
        <h2 className="mb-2 text-xl">Who can see what</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>Your name, username, bio, notes, shelf, crates and follows are public. Anyone can see them, even without an account.</li>
          <li>Your email and phone number are private. Only you and the site admins can see them.</li>
          <li>Nobody can see your password, including admins.</li>
        </ul>
      </section>
      <section>
        <h2 className="mb-2 text-xl">Cookies</h2>
        <p>
          The site uses one cookie. It keeps you logged in while you move between pages and it goes away when you log
          out. There are no ads and no tracking cookies. Your browser also remembers that you closed the privacy
          notice so it doesnt keep popping up.
        </p>
      </section>
      <section>
        <h2 className="mb-2 text-xl">Album information</h2>
        <p>
          Album covers, titles and tracklists come from the iTunes Search API. When you search, your browser sends the
          search words to Apple. We dont send them anything about your account.
        </p>
      </section>
      <section>
        <h2 className="mb-2 text-xl">Deleting your stuff</h2>
        <p>
          You can edit or delete your own notes at any time. If you want your whole account gone, ask an admin and
          they can remove it along with everything you posted.
        </p>
      </section>
      <p>
        <Link href="/" className="font-semibold text-label underline">
          ← Back to home
        </Link>
      </p>
    </article>
  );
}
