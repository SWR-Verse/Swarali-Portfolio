"use client";

import { useRef, useState, type FormEvent } from "react";

const EMAIL_TO = "swarali.designworks@gmail.com";

/** Sends the message to the site's own backend (/api/contact), which stores it
 * in the database. "Sent" only shows once the server confirms it is saved; if
 * anything fails the visitor is told and offered the email address instead. */
export default function ContactForm() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ name?: boolean; email?: boolean; message?: boolean }>({});
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const name = form.elements.namedItem("name") as HTMLInputElement;
    const email = form.elements.namedItem("email") as HTMLInputElement;
    const message = form.elements.namedItem("message") as HTMLTextAreaElement;
    const company = form.elements.namedItem("company") as HTMLInputElement;

    const nameBad = !name.value.trim();
    const emailBad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    const messageBad = !message.value.trim();
    setErrors({ name: nameBad, email: emailBad, message: messageBad });
    setFailed(null);
    if (nameBad || emailBad || messageBad) {
      (nameBad ? name : emailBad ? email : message).focus();
      return;
    }

    const intent =
      (form.querySelector("input[name=intent]:checked") as HTMLInputElement | null)?.value ?? "Hire";

    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.value.trim(),
          email: email.value.trim(),
          intent,
          message: message.value.trim(),
          company: company.value,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setSent(true);
      } else if (data.error === "too_many") {
        setFailed("You've sent a few messages already — give it a little while, or email me directly.");
      } else {
        setFailed("That didn't go through on my side.");
      }
    } catch {
      setFailed("That didn't go through — check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  function sendAnother() {
    formRef.current?.reset();
    setErrors({});
    setFailed(null);
    setSent(false);
  }

  return (
    <>
      <form id="cform" ref={formRef} noValidate onSubmit={handleSubmit} className={sent ? "gone" : undefined}>
        <div className="fgrid">
          <div className={`field${errors.name ? " err" : ""}`}>
            <label htmlFor="name">Your name</label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="Who's writing?"
              autoComplete="name"
              onChange={() => setErrors((s) => ({ ...s, name: false }))}
            />
            <div className="msg">A name would be nice.</div>
          </div>
          <div className={`field${errors.email ? " err" : ""}`}>
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="where.i.reply@to.you"
              autoComplete="email"
              onChange={() => setErrors((s) => ({ ...s, email: false }))}
            />
            <div className="msg">That email looks a little off.</div>
          </div>

          <div className="field full">
            <label>What&apos;s this about?</label>
            <div className="chips">
              <input type="radio" id="r1" name="intent" value="Hire" defaultChecked />
              <label htmlFor="r1">Hire me</label>
              <input type="radio" id="r2" name="intent" value="Collaborate" />
              <label htmlFor="r2">Collaborate</label>
              <input type="radio" id="r3" name="intent" value="Saying hi" />
              <label htmlFor="r3">Just saying hi</label>
            </div>
          </div>

          {/* Hidden from people; bots fill it in, and those messages are dropped. */}
          <div className="hp" aria-hidden="true">
            <label htmlFor="company">Company</label>
            <input type="text" id="company" name="company" tabIndex={-1} autoComplete="off" />
          </div>

          <div className={`field full${errors.message ? " err" : ""}`}>
            <label htmlFor="message">The message</label>
            <textarea
              id="message"
              name="message"
              placeholder="What's on your mind?"
              onChange={() => setErrors((s) => ({ ...s, message: false }))}
            />
            <div className="msg">Even one line is fine — but there should be one.</div>
          </div>
        </div>

        <button className="submit" type="submit" disabled={sending} aria-busy={sending}>
          {sending ? "Sending…" : <>Send it <span>↗</span></>}
        </button>
        {failed ? (
          <p className="tinynote form-fail" role="alert">
            {failed} You can always reach me at <a href={`mailto:${EMAIL_TO}`}>{EMAIL_TO}</a>.
          </p>
        ) : (
          <p className="tinynote">I&rsquo;ll get back to you soon. Pinky promise.</p>
        )}
      </form>

      <div className={`sent${sent ? " on" : ""}`} id="sent">
        <h3>Sent. Now the waiting.</h3>
        <p>
          I read everything and I reply to everything — usually within a day, occasionally two if I&apos;ve fallen
          into a Figma file and started arguing with myself about 2&nbsp;pixels. <b>It happens. I always come back
          out. Don&apos;t worry.</b>
        </p>
        <button className="again" type="button" onClick={sendAnother}>
          Send another ↗
        </button>
      </div>
    </>
  );
}
