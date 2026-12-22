type Project = { name: string; href?: string };

const openSource: Project[] = [
  { name: "drer", href: "https://github.com/apreezofficial/drer" },
  { name: "apsoundly", href: "https://github.com/apreezofficial/apsoundly" },
  { name: "darky", href: "https://github.com/apreezofficial/darky" },
  { name: "pillow-php", href: "https://github.com/apreezofficial/pillow-php" },
  { name: "aidetector", href: "https://github.com/apreezofficial/aidetector" },
  { name: "zeroth-ai", href: "https://github.com/apreezofficial/zeroth-ai" },
  { name: "bgremoved", href: "https://github.com/apreezofficial/bgremoved" },
  { name: "jidosaap", href: "https://github.com/apreezofficial/jidosaap" },
  { name: "dirty-type", href: "https://github.com/apreezofficial/dirty-type" },
  { name: "devdrawer", href: "https://github.com/apreezofficial/devdrawer" },
  { name: "iloveclean", href: "https://github.com/apreezofficial/iloveclean" },
  { name: "autchat", href: "https://github.com/apreezofficial/autchat" },
  { name: "spoweb", href: "https://github.com/apreezofficial/spoweb" },
  { name: "ihatepdfs", href: "https://github.com/apreezofficial/ihatepdfs" },
  { name: "apanalytics", href: "https://github.com/apreezofficial/ap-analytics" },
  { name: "dev-gems", href: "https://github.com/apreezofficial/dev-gems" },
  { name: "invoice-script", href: "https://github.com/apreezofficial/invoice-script" },
  { name: "myroadmaps", href: "https://github.com/apreezofficial/myroadmaps" },
  { name: "Urlite", href: "https://github.com/apreezofficial/Urlite" },
  { name: "pdf-word-next", href: "https://github.com/apreezofficial/pdf-word-next" },
];

const work: Project[] = [
  { name: "Edebooking", href: "https://edebooking.com" },
  { name: "yizelearn", href: "https://yizelearn.com" },
  { name: "difiab", href: "https://difiabglobal.com" },
  { name: "sonturk", href: "https://staging.sonturksupermarket.com" },
  { name: "veloautos", href: "https://veloautos.com" },
  { name: "itrustrapidlogistics", href: "https://itrustrapidlogistics.com" },
  { name: "vidodash", href: "https://vidodash.com" },
  { name: "carswap", href: "https://carswap.ng" },
  { name: "jujo", href: "https://getjujo.com" },
  { name: "15+ more", href: "https://preciousadedokun.com.ng/projects" },
];

function ProjectColumn({ title, projects, reverse = false }: { title: string; projects: Project[]; reverse?: boolean }) {
  const items = projects;
  return (
    <section className="project-column" aria-label={title}>
      <h2>{title}</h2>
      <div className="project-window">
        <div className={"project-track" + (reverse ? " project-track-reverse" : "")} style={{ animationDuration: `${items.length * 3}s` }}>
          {[0, 1].map(copy => (
            <div key={copy} className="project-group" aria-hidden={copy === 1 ? true : undefined}>
              {items.map(project => {
                const content = <span className="project-label">{project.name}</span>;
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
    <a className="hire-link" href="https://www.preciousadedokun.com.ng/contact" target="_blank" rel="noreferrer">
      <svg className="hire-spark" aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/></svg>
      <span>hire me</span>
      <svg className="hire-arrow" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>
    </a>
  </div>;
}
