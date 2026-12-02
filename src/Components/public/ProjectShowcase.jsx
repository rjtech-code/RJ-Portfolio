import { useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, Globe2, X } from "lucide-react";
import { Section } from "../common/primitives";
import { services } from "../../data/services";
import { HeroIllustration } from "./Illustrations";

const groups = [
  { key: "Completed", title: "Completed Projects", description: "Delivered projects, live and ready to explore." },
  { key: "In Progress", title: "In-Progress Projects", description: "Products and experiences currently being built." },
  { key: "On Hold", title: "On-Hold Projects", description: "Projects temporarily paused." },
];

const groupStatus = (status) => status === "Completed" ? "Completed" : status === "On Hold" ? "On Hold" : "In Progress";
const orderedProjects = (projects) => [...projects].sort((a, b) => {
  const rank = { Completed: 0, "In Progress": 1, "On Hold": 2 };
  return rank[groupStatus(a.status)] - rank[groupStatus(b.status)];
});

function Preview({ project, compact = false }) {
  const [failed, setFailed] = useState(false);
  const [mobileViewport, setMobileViewport] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const viewportRef = useRef(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 640px)");
    const update = () => setMobileViewport(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return undefined;
    const observer = new ResizeObserver((entries) => setContainerWidth(entries[0]?.contentRect.width || node.clientWidth));
    observer.observe(node);
    setContainerWidth(node.clientWidth);
    return () => observer.disconnect();
  }, []);

  useEffect(() => setFailed(false), [project.liveUrl]);

  const frameWidth = mobileViewport ? 300 : 1200;
  const frameHeight = mobileViewport ? 700 : 760;
  const scale = Math.min(1, containerWidth > 0 ? containerWidth / frameWidth : 1);

  return (
    <div className={`relative min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#07101f] ${compact ? "shadow-lg shadow-black/20" : ""}`}>
      <div className="flex h-8 items-center gap-2 border-b border-white/10 bg-[#111c2e] px-3">
        <span className="h-2 w-2 rounded-full bg-red-400" />
        <span className="h-2 w-2 rounded-full bg-amber-300" />
        <span className="h-2 w-2 rounded-full bg-emerald-400" />
        <div className="ml-2 flex min-w-0 flex-1 items-center gap-1.5 rounded-md bg-black/30 px-2 py-1 text-[10px] text-slate-400">
          <Globe2 size={10} className="shrink-0" />
          <span className="truncate">{project.liveUrl || "Website preview"}</span>
          <span className="ml-auto shrink-0 text-[9px] uppercase tracking-wider text-slate-500">{mobileViewport ? "Mobile" : "Desktop"}</span>
        </div>
      </div>
      {project.liveUrl && !failed ? (
        <div ref={viewportRef} className="relative w-full overflow-hidden bg-white" style={{ height: frameHeight * scale }}>
          <iframe
            title={`${project.name} live website preview`}
            src={project.liveUrl}
            loading="lazy"
            onError={() => setFailed(true)}
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute top-0 max-w-none border-0 bg-white"
            style={{
              width: frameWidth,
              height: frameHeight,
              left: "50%",
              transform: `translateX(-50%) scale(${scale})`,
              transformOrigin: "top center",
              pointerEvents: "none",
            }}
          />
        </div>
            ) : project.previewImage ? (
        <img src={project.previewImage} alt={`${project.name} project preview`} loading="lazy" className={`w-full bg-[#0b1424] object-contain ${compact ? "max-h-[650px]" : "h-52 sm:h-60"}`} />
      ) : (
        <div className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#10264A] to-[#081329] px-6 text-center ${compact ? "min-h-64" : "h-52 sm:h-60"}`}>
          <Globe2 size={30} className="text-[#F97316]" />
          <p className="text-sm text-slate-300">Add a live URL or preview image in the admin panel.</p>
        </div>
      )}
    </div>
  );
}

function ProjectDetails({ project, onClose }) {
  const service = services.find((item) => item.slug === project.serviceType);
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="project-detail-title" className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0b1424] p-5 shadow-2xl sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F97316]">Project details</p>
            <h2 id="project-detail-title" className="mt-2 text-2xl font-extrabold text-white">{project.name}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close project details" className="rounded-full border border-white/10 p-2 text-slate-300 hover:text-white"><X size={18} /></button>
        </div>
        <div className="mb-5"><Preview project={project} /></div>
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <p className="rounded-xl bg-white/[0.04] p-3 text-slate-300"><span className="block text-xs text-slate-500">Service</span><span className="mt-1 block font-semibold text-white">{service?.title || project.serviceTypeLabel || project.serviceType || "Project"}</span></p>
          <p className="rounded-xl bg-white/[0.04] p-3 text-slate-300"><span className="block text-xs text-slate-500">Status</span><span className="mt-1 block font-semibold text-white">{groupStatus(project.status)}</span></p>
          {project.clientName && <p className="rounded-xl bg-white/[0.04] p-3 text-slate-300"><span className="block text-xs text-slate-500">Client</span><span className="mt-1 block font-semibold text-white">{project.clientName}</span></p>}
          {project.budget != null && <p className="rounded-xl bg-white/[0.04] p-3 text-slate-300"><span className="block text-xs text-slate-500">Project value</span><span className="mt-1 block font-semibold text-white">₹{Number(project.budget).toLocaleString("en-IN")}</span></p>}
        </div>
        {project.description && <p className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-300">{project.description}</p>}
        {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#F97316] px-4 py-3 text-sm font-bold text-white transition hover:bg-orange-500">Go Live <ExternalLink size={15} /></a>}
      </section>
    </div>
  );
}

function ProjectCard({ project, compact = false }) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const status = groupStatus(project.status);
  const service = services.find((item) => item.slug === project.serviceType);

  if (compact) {
    return (
      <>
        <article className="min-w-0 overflow-hidden rounded-2xl border border-[var(--rj-panel-border)] bg-[var(--rj-panel)] transition-colors hover:border-[#F97316]/50">
          <div className="p-2 sm:p-4">
            <Preview project={project} compact />
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 pb-3 pt-1 sm:flex sm:justify-between sm:gap-3 sm:px-5 sm:pb-5">
            <div className="min-w-0">
              <h3 className="truncate text-base font-extrabold text-white sm:text-2xl">{project.name}</h3>
              {project.budget != null && <p className="mt-1 text-sm font-semibold text-[#FDBA74]">₹{Number(project.budget).toLocaleString("en-IN")}</p>}
            </div>
            <div className="flex shrink-0 flex-nowrap gap-1.5 sm:gap-2">
              <button type="button" onClick={() => setDetailsOpen(true)} className="inline-flex items-center justify-center rounded-lg border border-white/15 px-2.5 py-2 text-xs font-bold text-white transition hover:border-[#F97316] hover:text-[#FDBA74] sm:px-4 sm:py-2.5 sm:text-sm">Details</button>
              {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#F97316] px-2.5 py-2 text-xs font-bold text-white transition hover:bg-orange-500 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm">Go Live <ExternalLink size={14} /></a>}
            </div>
          </div>
        </article>
        {detailsOpen && <ProjectDetails project={project} onClose={() => setDetailsOpen(false)} />}
      </>
    );
  }

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--rj-panel-border)] bg-[var(--rj-panel)] transition-colors hover:border-[#F97316]/50">
      <div className="grid flex-1 gap-4 p-4 sm:grid-cols-[1.05fr_0.95fr] sm:p-5">
        <div className="flex min-w-0 flex-col">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#F97316]/30 bg-[#F97316]/10 px-2.5 py-1 text-[11px] font-bold text-[#FDBA74]">{service?.title || project.serviceTypeLabel || project.serviceType || "Project"}</span>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${status === "Completed" ? "bg-emerald-400/10 text-emerald-300" : status === "On Hold" ? "bg-amber-400/10 text-amber-200" : "bg-sky-400/10 text-sky-200"}`}>{status}</span>
          </div>
          <h3 className="text-xl font-extrabold leading-tight text-white">{project.name}</h3>
          {project.clientName && <p className="mt-1 text-xs text-slate-400">For {project.clientName}</p>}
          {project.description && <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-slate-300">{project.description}</p>}
          {project.budget != null && <p className="mt-4 text-sm font-semibold text-white">Project value: ₹{Number(project.budget).toLocaleString("en-IN")}</p>}
          <div className="mt-auto flex flex-wrap gap-3 pt-5">
            {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-[#F97316] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-orange-500">Go Live <ExternalLink size={14} /></a>}
          </div>
        </div>
        <Preview project={project} />
      </div>
    </article>
  );
}

export default function ProjectShowcase({ projects = [], mode = "home", serviceType = null }) {
  const visibleProjects = useMemo(() => orderedProjects(
    projects.filter((project) =>
      (!serviceType || project.serviceType === serviceType) &&
      (mode === "home" ? project.publishToWebsite === true : mode === "all" ? project.showOnHome === true : true)
    )
  ), [projects, mode, serviceType]);

  if (!visibleProjects.length) return null;

  if (mode === "all") {
    return (
      <Section id="featured-client-projects" eyebrow="Selected work" title="Featured client projects" intro="Explore the projects selected by our team for the RJ TechForce portfolio.">
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleProjects.map((project, index) => (
            <li key={project._id || project.name} className="animate-fade-up" style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}>
              <ProjectCard project={project} compact />
            </li>
          ))}
        </ul>
      </Section>
    );
  }

  // Keep the existing service-detail-page project groups unchanged.
  if (mode === "sections") {
    return (
      <>
        {groups.map((group) => {
          const items = visibleProjects.filter((project) => groupStatus(project.status) === group.key);
          if (!items.length) return null;
          return (
            <Section key={group.key} eyebrow="Selected work" title={group.title} intro={group.description}>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {items.map((project) => <ProjectCard key={project._id || project.name} project={project} />)}
              </div>
            </Section>
          );
        })}
      </>
    );
  }

  const featuredProjects = visibleProjects.filter((project) => project.showOnHome === true).slice(0, 4);
  const typeLabel = (project) => project.projectType || ({
    "website-development": "Website",
    "web-application-development": "Web Application",
    "react-development": "Software",
    "ui-ux-design": "UI/UX Design",
    "saas-development": "Software",
    "ecommerce-development": "E-Commerce",
  }[project.serviceType] || "Other Projects");
  const typeOrder = ["Website", "Web Application", "Mobile Application", "Software", "AI Application", "E-Commerce", "UI/UX Design"];
  const serviceSections = [...new Set(visibleProjects.map(typeLabel))]
    .sort((a, b) => {
      const ai = typeOrder.indexOf(a);
      const bi = typeOrder.indexOf(b);
      return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
    })
    .map((type) => {
      const typeProjects = visibleProjects.filter((project) => typeLabel(project) === type);
      const relatedService = services.find((service) => service.slug === typeProjects[0]?.serviceType) ||
        services.find((service) => ({
          Website: "website-development",
          "Web Application": "web-application-development",
          Software: "saas-development",
          "E-Commerce": "ecommerce-development",
          "UI/UX Design": "ui-ux-design",
        }[type] === service.slug));
      return { type, projects: typeProjects, service: relatedService };
    });

  const cardGrid = featuredProjects.length === 1
    ? "grid-cols-1 max-w-2xl mx-auto"
    : featuredProjects.length === 2
      ? "grid-cols-1 sm:grid-cols-2 max-w-5xl mx-auto"
      : featuredProjects.length === 3
        ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
        : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4";

  const modelFor = (type, service) => {
    const variants = {
      Website: "monitor",
      "Web Application": "dashboard",
      "Mobile Application": "phones",
      Software: "dashboard",
      "AI Application": "atom",
      "E-Commerce": "store",
      "UI/UX Design": "phones",
    };
    return variants[type] || ({
      website: "monitor", webapp: "dashboard", react: "atom",
      uiux: "phones", saas: "dashboard", ecommerce: "store",
    }[service?.spot] || "laptop");
  };

  return (
    <div className="relative">
      {featuredProjects.length > 0 && (
        <Section
          eyebrow="Featured work"
          title="Selected projects, built to make an impact"
          intro="A closer look at the products and digital experiences we've created."
        >
          <ul className={`grid ${cardGrid} gap-5 lg:gap-6`}>
            {featuredProjects.map((project, index) => (
              <li
                key={project._id || project.name}
                className="min-w-0 animate-fade-up transition-transform duration-500 hover:-translate-y-2"
                style={{ animationDelay: `${index * 120}ms` }}
              >
                <ProjectCard project={project} compact />
              </li>
            ))}
          </ul>
          {visibleProjects.filter((project) => project.showOnHome === true).length > 4 && (
            <div className="mt-10 flex justify-center">
              <a href="/portfolio#featured-client-projects" className="inline-flex items-center gap-2 rounded-full border border-[#F97316]/50 px-7 py-3 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#F97316] hover:border-[#F97316]">
                View more projects <ExternalLink size={15} aria-hidden="true" />
              </a>
            </div>
          )}
        </Section>
      )}

      {serviceSections.map(({ type, service, projects: serviceProjects }, index) => (
        <Section
          key={type}
          eyebrow="Explore by service"
          title={type}
          intro={service?.summary || `Selected ${type.toLowerCase()} projects designed and developed by RJ TechForce.`}
          tone={index % 2 === 1 ? "light" : undefined}
        >
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div className={`max-w-2xl ${index % 2 === 1 ? "lg:order-2" : ""}`}>
              <p className="text-base leading-8 text-[#CBD5E1]">
                {service?.intro || `We design and build ${type.toLowerCase()} solutions around real business requirements, with a focus on usability, reliability and a polished user experience.`}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href={`/services/${service?.slug || "services"}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F97316] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-950/20 transition-all duration-300 hover:-translate-y-1 hover:bg-orange-500"
                >
                  Explore {type} <ExternalLink size={15} aria-hidden="true" />
                </a>
                <span className="text-sm text-slate-400">
                  {serviceProjects.length} {serviceProjects.length === 1 ? "project" : "projects"} in our portfolio
                </span>
              </div>
            </div>
            <div className={`relative mx-auto w-full max-w-xl ${index % 2 === 1 ? "lg:order-1" : ""}`}>
              <div className="absolute inset-8 rounded-full bg-[#F97316]/10 blur-3xl" aria-hidden="true" />
              <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#122746] via-[#0B1830] to-[#07101F] p-5 shadow-[0_25px_80px_-35px_rgba(56,189,248,0.35)] sm:p-8">
                <div className="absolute right-5 top-5 h-2 w-2 rounded-full bg-[#F97316] shadow-[0_0_18px_5px_rgba(249,115,22,0.35)]" />
                <HeroIllustration variant={modelFor(type, service)} />
                <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{type}</span>
                  <span className="text-xs font-bold text-[#FDBA74]">{String(serviceProjects.length).padStart(2, "0")} {serviceProjects.length === 1 ? "project" : "projects"}</span>
                </div>
              </div>
            </div>
          </div>
        </Section>
      ))}
    </div>
  );
}
