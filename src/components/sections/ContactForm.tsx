"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { toast } from "@/components/ui/toast";
import { copyText, messageText, sendMessage, type Message } from "@/lib/contact";

function emailError(value: string) {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "";
  if (/^[^\s@]+@[^\s@.]+\.?$/.test(value)) return "This address is missing its ending, like .com";
  return "Add an email address like you@company.com, so I can reply.";
}

async function copy(text: string, what: string) {
  if (await copyText(text)) toast({ message: `${what} copied` });
  else toast({ message: `Could not copy the ${what.toLowerCase()}. Select it and copy it by hand.`, tone: "error" });
}

// A ref callback: the result takes focus when it replaces the form.
const takeFocus = (element: HTMLElement | null) => element?.focus();

export function ContactForm({ to }: { to: string }) {
  const [value, setValue] = useState<Message>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({ email: "", message: "" });
  const [state, setState] = useState<"edit" | "opened" | "nothing">("edit");

  const field = (name: keyof Message) => ({
    name,
    value: value[name],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValue({ ...value, [name]: e.target.value });
      setErrors({ ...errors, [name]: "" });
    },
  });

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = {
      email: emailError(value.email.trim()),
      message: value.message.trim() ? "" : "Write a line or two before sending.",
    };
    setErrors(found);
    const bad = found.email ? "email" : found.message ? "message" : null;
    if (bad) return (e.currentTarget.elements.namedItem(bad) as HTMLElement).focus();
    setState(await sendMessage(to, value));
  };

  if (state === "edit")
    return (
      <form noValidate onSubmit={submit} className="js-only flex flex-col gap-3.5">
        <Field label="Your name" autoComplete="name" {...field("name")} />
        <Field label="Your email" type="email" autoComplete="email" placeholder="you@company.com" error={errors.email} {...field("email")} />
        <Field label="What is it about?" multiline error={errors.message} {...field("message")} />
        <Button type="submit" variant="main" large icon="mail">
          Open in your email app
        </Button>
      </form>
    );

  const opened = state === "opened";
  return (
    <div ref={takeFocus} tabIndex={-1} role="status" className="flex flex-col gap-3 border-y border-line py-6 outline-none">
      <h2 className={`flex items-center gap-2 text-xl leading-[26px] font-bold ${opened ? "text-signal" : "text-error"}`}>
        <Icon name={opened ? "check" : "alert"} size={20} />
        {opened ? "Your email is ready" : "Nothing opened"}
      </h2>
      <p className="text-quiet">
        {opened
          ? "I filled in a draft for you. Press send in your email app and it reaches me directly."
          : "This device may not have an email app. Your message is still here. Copy it and send it from anywhere."}
      </p>
      <div className="flex flex-wrap gap-2">
        {!opened && (
          <>
            <Button variant="main" icon="copy" onClick={() => copy(messageText(value), "Message")}>
              Copy message
            </Button>
            <Button icon="copy" onClick={() => copy(to, "Address")}>
              Copy address
            </Button>
          </>
        )}
        <Button variant={opened ? "secondary" : "quiet"} onClick={() => setState("edit")}>
          Change the message
        </Button>
      </div>
    </div>
  );
}
