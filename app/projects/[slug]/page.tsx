import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MediaScene } from "@/components/MediaScene";
import { findProject, getNextProject, projects } from "@/data/projects";
import { site } from "@/data/site";

function safeExternalUrl(value?: string) {
  if (!value) return undefined;
  try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined; } catch { return undefined; }
}

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) return {};
  return { title: project.title, description: project.description };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) notFound();
  const next = getNextProject(slug);
  const demoUrl = safeExternalUrl(project.demoUrl);
  const sourceUrl = safeExternalUrl(project.href);
  const index = projects.findIndex((item) => item.slug === slug) + 1;

  return (
    <main className="project-page entrance">
      <div className="project-detail-heading">
        <p className="overline">{String(index).padStart(2, "0")} / {project.category}</p>
        <h1>{project.title}</h1>
      </div>
      <div className="project-detail-grid">
        <div className="project-main-media">
          <MediaScene project={project} label={`${project.subtitle} / Visual study`} />
        </div>
        <div className="project-story">
          <p className="project-lede">{project.description}</p>
          <div className="detail-meta">
            <p>© {project.year}</p>
            <p>{project.status}</p>
          </div>
          <div className="project-actions">
            {demoUrl ? (
              <a className="outlined-button" href={demoUrl} target="_blank" rel="noopener noreferrer">Open live demo ↗</a>
            ) : (
              <span className="project-availability">Live demo not publicly verified yet</span>
            )}
            {sourceUrl ? (
              <a className="outlined-button" href={sourceUrl} target="_blank" rel="noopener noreferrer">{project.linkLabel || "View public code"} ↗</a>
            ) : (
              <span className="project-availability">Public source link unavailable</span>
            )}
          </div>
        </div>
      </div>
      <div className="project-detail-extras">
        <div><span className="meta-label">Project</span><p>{project.subtitle}</p></div>
        <div><span className="meta-label">Discipline</span><p>{project.category}</p></div>
        <div><span className="meta-label">Technologies</span><p>{project.stack.join(" · ")}</p></div>
      </div>
      <section className="project-highlights-section" aria-labelledby="highlights-heading">
        <p className="overline">Engineering notes</p>
        <h2 id="highlights-heading">WHAT I WORKED ON</h2>
        <ul className="project-highlights">
          {project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
        </ul>
      </section>
      <Link className="next-project" href={`/projects/${next.slug}`}>
        <span className="next-kicker">Next project</span>
        <span className="next-title">{String((index % projects.length) + 1).padStart(2, "0")} {next.title} <span aria-hidden="true">↗</span></span>
      </Link>
      <footer className="global-footer"><Link href="/">← All projects</Link><span>{site.name}</span><span>© {site.year}</span></footer>
    </main>
  );
}
