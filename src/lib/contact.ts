export type Message = { name: string; email: string; message: string };

export function messageText({ name, email, message }: Message) {
  return `${message.trim()}\n\n${[name.trim(), email.trim()].filter(Boolean).join("\n")}`;
}

/**
 * Opens a draft in the visitor's email app. A browser cannot tell whether that worked, so
 * losing focus within 1.5 seconds counts as "opened". Nothing is ever sent from here.
 */
export function sendMessage(to: string, value: Message) {
  const subject = value.name.trim() ? `Message from ${value.name.trim()}` : "Message from your website";
  return new Promise<"opened" | "nothing">((resolve) => {
    const done = (result: "opened" | "nothing") => {
      clearTimeout(timer);
      removeEventListener("blur", opened);
      document.removeEventListener("visibilitychange", opened);
      resolve(result);
    };
    const opened = () => done("opened");
    const timer = setTimeout(() => done("nothing"), 1500);
    addEventListener("blur", opened);
    document.addEventListener("visibilitychange", opened);
    location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(messageText(value))}`;
  });
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Plain http and older browsers have no clipboard API.
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    return copied;
  }
}
