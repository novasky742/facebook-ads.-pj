import { logout } from "./actions";
import { getSession } from "@/lib/session";
import { getManagedPages } from "@/lib/meta";

export const dynamic = "force-dynamic";

export default async function Home() {
  const session = await getSession();
  let pages: Awaited<ReturnType<typeof getManagedPages>> = [];
  let pageError = "";

  if (session) {
    try {
      pages = await getManagedPages(session.accessToken);
    } catch {
      pageError = "Could not load Pages from Meta. Reconnect and check the permissions granted to this app.";
    }
  }

  return (
    <main className="container">
      <header className="topbar">
        <a className="brand" href="/">Pages Manager</a>
        {session ? (
          <form action={logout}><button className="button secondary" type="submit">Log out</button></form>
        ) : null}
      </header>

      <section className="hero">
        <p className="eyebrow">META GRAPH API · AUTHORIZED ACCESS</p>
        <h1>Manage your Facebook Pages</h1>
        <p className="intro">Sign in with Meta to view Pages that your account is authorized to manage.</p>
      </section>

      {!session ? (
        <section className="panel sign-in">
          <h2>Connect your account</h2>
          <p>Access is granted by Meta. This starter only reads the Pages available to your account.</p>
          <a className="button" href="/api/auth/login">Continue with Facebook</a>
        </section>
      ) : (
        <section className="panel">
          <div className="section-heading">
            <div><h2>Your Pages</h2><p>Pages returned by Meta for this authorized session.</p></div>
            <span className="count">{pages.length}</span>
          </div>
          {pageError ? <p className="notice" role="alert">{pageError}</p> : null}
          {!pageError && pages.length === 0 ? <p className="empty">No Pages were returned for this account.</p> : null}
          <ul className="page-list">
            {pages.map((page) => (
              <li className="page-card" key={page.id}>
                <span className="page-icon" aria-hidden="true">f</span>
                <div><strong>{page.name}</strong><p>{page.category || "Facebook Page"}</p></div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <footer>Uses Meta’s official OAuth and Graph API. No accounts are created.</footer>
    </main>
  );
}
