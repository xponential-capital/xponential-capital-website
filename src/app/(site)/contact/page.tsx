import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { TextLink } from "@/components/HomeJourney";
import { ScrollStage, type Chapter } from "@/components/ScrollStage";
import { contact, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Xponential Capital.",
};

export default function ContactPage() {
  const chapters: Chapter[] = [
    {
      at: [0.27, 0.44],
      node: (
        <div className="stage-copy">
          <p className="story-label">Based In</p>
          <h2>{site.location}</h2>
        </div>
      ),
    },
    {
      at: [0.47, 0.72],
      node: (
        <div className="stage-copy">
          <h2>Wherever You&apos;re Building</h2>
          <p className="stage-lead">{contact.body}</p>
        </div>
      ),
    },
    {
      at: [0.77, 9],
      node: (
        <div className="stage-copy">
          <h2>Send Us a Message</h2>
          <p>Tell us what you&apos;re working on, and we&apos;ll reply by email.</p>
          <div className="stage-actions">
            <TextLink href="#message">Write to Us</TextLink>
          </div>
        </div>
      ),
    },
  ];

  return (
    <>
      <ScrollStage
        scene="contact"
        sceneProps={{}}
        height={430}
        autoplay={{ key: "xpc-contact-intro", seconds: 8, skipTo: "#message" }}
        intro={
          <>
            <h1>{contact.heading}</h1>
            <p className="lead">{contact.intro}</p>
            <p className="scroll-hint">Scroll to continue</p>
          </>
        }
        chapters={chapters}
      />
      <section id="message" className="section" aria-labelledby="message-heading">
        <div className="wrap contact-layout">
          <div className="feature-body">
            <h2 id="message-heading">Send Us a Message</h2>
            <p style={{ fontSize: "var(--step-1)", color: "var(--ivory)", lineHeight: 1.4 }}>{contact.intro}</p>
            <p>{contact.body}</p>
            <p>{site.location}</p>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
