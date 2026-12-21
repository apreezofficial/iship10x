type Project = { name: string; href?: string; detail?: string };

const openSource: Project[] = [
  { name: "darky", href: "https://github.com/apreezofficial/darky" },
  { name: "pillow-php", href: "https://github.com/apreezofficial/pillow-php" },
  { name: "dev-gems", href: "https://github.com/apreezofficial/dev-gems" },
  { name: "invoice-script", href: "https://github.com/apreezofficial/invoice-script" },
  { name: "myroadmaps", href: "https://github.com/apreezofficial/myroadmaps" },
  { name: "Urlite", href: "https://github.com/apreezofficial/Urlite" },
  { name: "pdf-word-next", href: "https://github.com/apreezofficial/pdf-word-next" },
];

const work: Project[] = [
  { name: "GetThingsOnline", detail: "Backend migration", href: "https://getthingsonline.co.uk/" },
  { name: "Agreonpay", detail: "Agro-fintech" },
  { name: "Proforms", detail: "Form builder" },
  { name: "Octobersrich", detail: "Website", href: "https://octobersrich.vercel.app/" },
];

function ProjectColumn({ title, projects, reverse = false }: { title: string; projects: Project[]; reverse?: boolean }) {
  const items = projects.slice(0, 7);
  return (
    <section className="project-column" aria-label={title}>
      <h2>{title}</h2>
      <div className="project-window">
        <div className={"project-track" + (reverse ? " project-track-reverse" : "")}>
          {[0, 1].map(copy => (
            <div key={copy} className="project-group" aria-hidden={copy === 1 ? true : undefined}>
              {items.map(project => {
                const content = <><span className="project-label">{project.name}</span>{project.detail && <span className="project-detail">{project.detail}</span>}{project.href && <span className="project-arrow" aria-hidden="true">↗</span>}</>;
                return project.href
                  ? <a className="project-card" key={project.name} href={project.href} target="_blank" rel="noreferrer" tabIndex={copy ? -1 : undefined}>{content}</a>
                  : <div className="project-card" key={project.name}>{content}</div>;
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProjectColumns() {
  return <div className="project-columns">
    <ProjectColumn title="open source" projects={openSource} />
    <ProjectColumn title="work" projects={work} reverse />
  </div>;
}
