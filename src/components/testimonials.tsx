import antonSrc from "#assets/img/testimonials/anton-hofmann.jpeg";
import vasiliySrc from "#assets/img/testimonials/vasyl-shchukin.jpeg";
import yiannisSrc from "#assets/img/testimonials/yiannis-tsampoulatidis.png";
import { revealVariants, revealViewport, staggerVariants } from "#lib/motion";
import { cardClassName } from "#lib/styles";
import { cn } from "#lib/utils";
import * as m from "motion/react-m";

/**
 * Quotes from the previous www.oidc-spa.dev, kept word for word. The part
 * that answers "why switch" is set in the strong color.
 */
const testimonials: {
  name: string;
  role: string;
  photo: string;
  before: string;
  highlight: string;
  after?: string;
}[] = [
  {
    name: "Vasiliy Shchukin",
    role: "Software Engineer",
    photo: vasiliySrc,
    before:
      "I've been struggling with keycloak-js for days in my Solid JS app (gotta handle a plenty of edge cases, works awful with reactivity). But yesterday I tried the oidc-spa and it was like a charm! ",
    highlight:
      "I literally spined up everything in 15 minutes (comparing to ~7 days with keycloak-js).",
    after: " Thank you for an amazing solution!",
  },
  {
    name: "Anton Hofmann",
    role: "Full Stack Developer",
    photo: antonSrc,
    before:
      "My search for a new adapter was due to the unreliability I encountered with react-oidc-context. ",
    highlight:
      "The setup process with oidc-spa is not only simple and intuitive but also operates swiftly and reliably.",
  },
  {
    name: "Yiannis Tsampoulatidis",
    role: "Web Developer",
    photo: yiannisSrc,
    before:
      "Amazingly simplistic library that does what it says. In combination with Tanstack Router is a very powerful tool. ",
    highlight: "I have used a lot of different options before. Never going back.",
  },
];

export function Testimonials(props: { className?: string }) {
  return (
    <m.ul
      variants={staggerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={revealViewport}
      className={cn("grid gap-2.5 md:grid-cols-3", props.className)}
    >
      {testimonials.map(({ name, role, photo, before, highlight, after }) => (
        <m.li key={name} variants={revealVariants} className="flex">
          <figure className={cn("flex flex-col justify-between gap-6 p-5", cardClassName)}>
            <blockquote className="text-base text-pretty text-default">
              <p>
                &ldquo;{before}
                <span className="font-medium text-strong">{highlight}</span>
                {after}&rdquo;
              </p>
            </blockquote>
            <figcaption className="flex items-center gap-3">
              <img
                src={photo}
                alt=""
                width={40}
                height={40}
                loading="lazy"
                className="size-10 rounded-full object-cover"
              />
              <span className="flex flex-col">
                <span className="text-sm font-medium text-strong">{name}</span>
                <span className="text-xs text-default">{role}</span>
              </span>
            </figcaption>
          </figure>
        </m.li>
      ))}
    </m.ul>
  );
}
