import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  clients,
  contactIntro,
  contacts,
  email,
  emailHref,
  experience,
  profile,
  claudeTool,
  services,
  stack,
  stackDescription,
  testimonials,
} from "../data/profile";
import { ContactIcon } from "./ContactIcon";
import { ScrambleText } from "./ScrambleText";
import { ServiceIcon } from "./ServiceIcon";
import { TokenActivity } from "./TokenActivity";
import { useLiveRegions } from "./useLiveRegions";
import { useReveal } from "./useReveal";

// Index for staggered reveals (see [data-reveal="list"] in styles.css).
const order = (n: number) => ({ "--n": n }) as CSSProperties;

type SectionProps = {
  title: string;
  children: ReactNode;
};

const clientMarqueeCopies = [false, true] as const;

function Section({ title, children }: SectionProps) {
  const sectionSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const titleId = `${sectionSlug}-title`;

  return (
    <section
      id={sectionSlug}
      className={`profile-section profile-section--${sectionSlug}`}
      aria-labelledby={titleId}
    >
      <h2 id={titleId} data-reveal="title">
        <span>{title}</span>
      </h2>
      {children}
    </section>
  );
}

function LogoMarquee() {
  return (
    <div className="client-slab" role="group" aria-label="Selected client logos" data-live>
      <div className="client-marquee">
        <div className="client-track">
          {clientMarqueeCopies.map((isDuplicate) => (
            <div
              className="client-grid"
              aria-hidden={isDuplicate ? true : undefined}
              key={isDuplicate ? "duplicate" : "primary"}
            >
              {clients.map((client) => (
                <img
                  className="client-logo"
                  data-invert={"invertOnDark" in client ? true : undefined}
                  src={client.logo}
                  alt={isDuplicate ? "" : client.name}
                  width="264"
                  height="102"
                  decoding="async"
                  key={client.name}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Icon button that copies the address; the button beside it opens the mail app.
function CopyEmailButton() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = emailHref;
    }
  };

  return (
    <button
      className={`contact-icon${copied ? " is-copied" : ""}`}
      type="button"
      onClick={copy}
      aria-label={copied ? "Email address copied" : `Copy email address ${email}`}
      data-tip={copied ? "Copied" : "Copy email"}
    >
      <ContactIcon name={copied ? "check" : "email"} />
    </button>
  );
}

function Overview() {
  return (
    <>
      <section className="intro-block" aria-label="About Alex">
        <div className="identity-row" data-reveal style={order(0)}>
          <img
            className="profile-avatar"
            src={profile.avatar}
            alt={profile.name}
            width="400"
            height="400"
          />
          <div>
            <h1>
              <ScrambleText text={profile.name} delay={350} />
            </h1>
            <p className="identity-role">
              <ScrambleText text={profile.role} delay={700} charMs={26} />
            </p>
          </div>
        </div>

        <div className="intro-about" data-reveal style={order(1)}>
          <p className="about-copy">{profile.about}</p>
        </div>

        <div className="intro-cta" data-reveal data-live style={order(2)}>
          <a className="primary-action" href="#reach-out">
            Get in touch
          </a>

          <div className="status-line">
            <span className="status-dot" aria-hidden="true" />
            <span className="status-line__text">
              <span>{profile.availability}</span>
              <span>{profile.timezone}</span>
            </span>
          </div>
        </div>

        <div className="stats-panel" data-reveal style={order(3)}>
          <dl className="stats-list">
            {profile.stats.map((stat) => (
              <div key={stat.label}>
                <dt>{stat.value}</dt>
                <dd>
                  {stat.label.split(/(\S+-\S+)/).map((part, i) =>
                    i % 2 ? (
                      <span className="nowrap" key={i}>
                        {part}
                      </span>
                    ) : (
                      part
                    ),
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <LogoMarquee />
        </div>
      </section>

      <Section title="Services">
        <div className="service-list" data-reveal="list" data-live>
          {services.map((service, index) => (
            <article key={service.title} style={order(index)}>
              <ServiceIcon name={service.icon} />
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section title="Stack">
        <p className="stack-description" data-reveal>
          {stackDescription}
        </p>
        <div className="tag-cloud" aria-label="Tools" data-reveal="list">
          {stack.map((tool, index) => (
            <span key={tool.name} style={{ ...order(index), "--tool": tool.tint } as CSSProperties}>
              <span className="tool-icon">
                <img
                  src={tool.icon}
                  alt=""
                  width="22"
                  height="22"
                  loading="lazy"
                  decoding="async"
                  data-invert={"invertOnDark" in tool ? true : undefined}
                />
              </span>
              {tool.name}
            </span>
          ))}
        </div>
        <article
          className="claude-card"
          data-reveal
          style={{ "--tool": claudeTool.tint } as CSSProperties}
        >
          <TokenActivity name={claudeTool.name} icon={claudeTool.icon} />
        </article>
      </Section>

      <Section title="Experience">
        <div className="timeline-list" data-reveal="list">
          {experience.map((item, index) => (
            <article key={`${item.company}-${item.years}`} style={order(index)}>
              <span>{item.years}</span>
              <h3>{item.company}</h3>
              <p className="role-line">{item.role}</p>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section title="Testimonials">
        <div className="testimonial-list" data-reveal="list">
          {testimonials.map((testimonial, index) => (
            <figure key={testimonial.name} style={order(index)}>
              <figcaption>
                {testimonial.avatar.startsWith("/") ? (
                  <img
                    className="avatar-token"
                    src={testimonial.avatar}
                    alt=""
                    width="40"
                    height="40"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <span className="avatar-token" aria-hidden="true">
                    {testimonial.avatar}
                  </span>
                )}
                <span className="testimonial-author">
                  <strong>{testimonial.name}</strong>
                  <span>{testimonial.role}</span>
                </span>
              </figcaption>
              <blockquote>“{testimonial.quote}”</blockquote>
            </figure>
          ))}
        </div>
      </Section>

      <Section title="Reach out">
        <p className="reachout-copy" data-reveal>
          {contactIntro}
        </p>
        <div className="reachout-actions" data-reveal data-live style={order(1)}>
          <a className="primary-action" href={emailHref}>
            <ContactIcon name="email" className="primary-action__icon" />
            Connect via email
          </a>
          <div className="contact-icons">
            <CopyEmailButton />
            {contacts.map((contact) => (
              <a
                className="contact-icon"
                href={contact.href}
                key={contact.label}
                target="_blank"
                rel="noreferrer"
                aria-label={`${contact.label}: ${contact.value}`}
                data-tip={contact.value}
              >
                <ContactIcon name={contact.icon} />
              </a>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}

export function Sidebar() {
  const sidebarRef = useRef<HTMLElement | null>(null);
  useReveal(sidebarRef);
  useLiveRegions(sidebarRef);

  const scrollToSidebarTop = () => {
    if (sidebarRef.current) {
      sidebarRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <aside className="sidebar" aria-label="Profile and project information" ref={sidebarRef}>
      <Overview />

      <footer className="sidebar-footer">
        <span>© 2026 Alex Melnikov</span>
        <button type="button" aria-label="Scroll to top" onClick={scrollToSidebarTop}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 13V3M4 7l4-4 4 4" />
          </svg>
          Top
        </button>
      </footer>
    </aside>
  );
}
