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
import { PixelAvatar } from "./PixelAvatar";
import { PixelBorder } from "./PixelBorder";
import { isPixelIcon, PixelIcon } from "./PixelIcon";
import { PixelStat } from "./PixelStat";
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
        {isPixelIcon(sectionSlug) ? <PixelIcon name={sectionSlug} /> : null}
        <span>{title}</span>
      </h2>
      {children}
    </section>
  );
}

const MARQUEE_SECONDS = 30; // one full loop when left alone
const MARQUEE_SLOW = 0.22; // speed while hovered
const MARQUEE_RADIUS = 150; // px of pointer influence

// The logo strip drifts on its own and can be scrolled by hand: drag or swipe it (with a
// flick that carries on), or scroll sideways with a trackpad or Shift + wheel. On hover it
// slows down and the logos near the pointer swell, lift and tilt like a dock. The two copies
// of the list make the loop seamless. Under reduced motion it is a plain scrollable row.
function LogoMarquee() {
  const slabRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slab = slabRef.current;
    const track = slab?.querySelector<HTMLElement>(".client-track");
    if (!slab || !track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const logos = [...slab.querySelectorAll<HTMLElement>(".client-logo")];
    const mags = logos.map(() => 0);
    const tilts = logos.map(() => 0);
    let pointerX: number | null = null;
    let lastX = 0;
    let tiltVelocity = 0;
    let rate = 1;
    let offset = 0;
    let fling = 0; // px per second left over from a drag or a wheel
    let dragging: { id: number; x: number; t: number; moved: number } | null = null;
    let visible = false;
    let frame = 0;
    let last = 0;

    const loopWidth = () => track.scrollWidth / 2;

    const tick = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      const width = loopWidth();
      const hovering = pointerX !== null;

      rate += ((dragging ? 0 : hovering ? MARQUEE_SLOW : 1) - rate) * 0.08;
      if (!dragging) {
        offset += (width / MARQUEE_SECONDS) * rate * dt + fling * dt;
        fling *= Math.pow(0.04, dt); // the flick dies out in about a second
      }
      if (width > 0) offset = ((offset % width) + width) % width;
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;

      tiltVelocity *= 0.86;
      // Per-logo dock work only while hovered or easing back to rest.
      if (canHover && (pointerX !== null || mags.some((m) => m > 0.002) || tilts.some((t) => Math.abs(t) > 0.05))) {
        logos.forEach((logo, i) => {
          let target = 0;
          if (pointerX !== null && !dragging) {
            const rect = logo.getBoundingClientRect();
            const t = Math.max(0, 1 - Math.abs(rect.left + rect.width / 2 - pointerX) / MARQUEE_RADIUS);
            target = t * t * (3 - 2 * t);
          }
          mags[i] += (target - mags[i]) * 0.2;
          tilts[i] += (Math.max(-9, Math.min(9, tiltVelocity * 0.9)) * mags[i] - tilts[i]) * 0.2;
          logo.style.setProperty("--mag", mags[i].toFixed(3));
          logo.style.setProperty("--tilt", tilts[i].toFixed(2));
        });
      }

      frame = visible ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (!frame && visible) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };

    const onMove = (event: PointerEvent) => {
      if (dragging && event.pointerId === dragging.id) {
        const dx = event.clientX - dragging.x;
        const t = event.timeStamp;
        offset -= dx;
        dragging.moved += Math.abs(dx);
        fling = (-dx / Math.max(1, t - dragging.t)) * 1000 * 0.6 + fling * 0.4;
        dragging.x = event.clientX;
        dragging.t = t;
      }
      if (event.pointerType === "mouse") {
        if (pointerX === null) lastX = event.clientX;
        tiltVelocity += event.clientX - lastX;
        lastX = event.clientX;
        pointerX = event.clientX;
        slab.classList.add("is-hovering");
      }
      start();
    };
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      dragging = { id: event.pointerId, x: event.clientX, t: event.timeStamp, moved: 0 };
      fling = 0;
      slab.setPointerCapture(event.pointerId);
      slab.classList.add("is-dragging");
      start();
    };
    const onUp = (event: PointerEvent) => {
      if (!dragging || event.pointerId !== dragging.id) return;
      if (event.timeStamp - dragging.t > 80) fling = 0; // held still before letting go
      dragging = null;
      slab.classList.remove("is-dragging");
    };
    const onLeave = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointerX = null;
      slab.classList.remove("is-hovering");
    };
    // Sideways scrolling only, so the page keeps its normal vertical wheel.
    const onWheel = (event: WheelEvent) => {
      const dx = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.shiftKey ? event.deltaY : 0;
      if (!dx) return;
      event.preventDefault();
      offset += dx;
      fling = dx * 6;
      start();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    observer.observe(slab);

    slab.addEventListener("pointerdown", onDown);
    slab.addEventListener("pointermove", onMove);
    slab.addEventListener("pointerup", onUp);
    slab.addEventListener("pointercancel", onUp);
    slab.addEventListener("pointerleave", onLeave);
    slab.addEventListener("wheel", onWheel, { passive: false });
    slab.classList.add("is-scrollable");
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      slab.removeEventListener("pointerdown", onDown);
      slab.removeEventListener("pointermove", onMove);
      slab.removeEventListener("pointerup", onUp);
      slab.removeEventListener("pointercancel", onUp);
      slab.removeEventListener("pointerleave", onLeave);
      slab.removeEventListener("wheel", onWheel);
      slab.classList.remove("is-scrollable");
    };
  }, []);

  return (
    <div className="client-slab" role="group" aria-label="Selected client logos" data-live ref={slabRef}>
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
                  data-wordmark={"wordmark" in client ? true : undefined}
                  src={client.logo}
                  alt={isDuplicate ? "" : client.name}
                  width={client.width}
                  height={client.height}
                  decoding="async"
                  draggable={false}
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
      <ContactIcon name={copied ? "check" : "copy"} />
      <PixelBorder />
    </button>
  );
}

function Overview() {
  return (
    <>
      <section className="intro-block" aria-label="About Alex">
        <div className="identity-row" data-reveal style={order(0)}>
          <PixelAvatar
            src={profile.avatar}
            alt={profile.name}
            video={profile.avatarVideo}
            poster={profile.avatarPoster}
          />
          <div>
            <h1>
              <ScrambleText text={profile.name} delay={350} />
            </h1>
            <p className="status-line">
              <span className="status-dot" aria-hidden="true" />
              <span className="status-line__text">
                <span>{profile.availability}</span>
                <span>{profile.timezone}</span>
              </span>
            </p>
          </div>
        </div>

        <div className="intro-about" data-reveal style={order(1)}>
          <p className="about-copy">{profile.about}</p>
        </div>

        <div className="intro-cta" data-reveal data-live style={order(2)}>
          <a className="primary-action primary-action--large" href="#reach-out">
            Get in touch
            <ContactIcon name="arrow" className="primary-action__arrow" />
            <PixelBorder idle />
          </a>
        </div>

        <div className="stats-panel" data-reveal style={order(3)}>
          <dl className="stats-list">
            {profile.stats.map((stat) => (
              <div key={stat.label}>
                <dt>
                  <PixelStat value={stat.value} />
                </dt>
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
        <ol className="timeline-list" data-reveal="list">
          {experience.map((item, index) => (
            <li key={`${item.company}-${item.years}`} style={order(index)}>
              <span className="timeline-years">
                <span className={`timeline-pixel${item.current ? " is-current" : ""}`} aria-hidden="true" />
                {item.years}
              </span>
              <div className="timeline-body">
                <h3>
                  {item.logo ? (
                    <img
                      className="timeline-logo"
                      src={item.logo}
                      alt=""
                      width="20"
                      height="20"
                      loading="lazy"
                      decoding="async"
                      data-invert={item.invertOnDark ? true : undefined}
                    />
                  ) : null}
                  {item.company}
                </h3>
                <p className="role-line">{item.role}</p>
                <p>{item.description}</p>
              </div>
            </li>
          ))}
        </ol>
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
            <PixelBorder idle />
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
                <PixelBorder />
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
          <PixelBorder />
        </button>
      </footer>
    </aside>
  );
}
