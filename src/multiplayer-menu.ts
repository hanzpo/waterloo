type Button = (label: string, fn: () => void, gold?: boolean) => void;

// The part of the pause menu about the room and who is in it.
export function roomMenu({
  crowd,
  select,
  button,
}: {
  crowd: boolean;
  select: (key: string) => void;
  button: Button;
}) {
  const panel = document.getElementById("panel") as HTMLDialogElement;
  const section = document.createElement("section");
  section.id = "friends";
  const summary = document.createElement("strong");
  summary.id = "party-status";
  section.append(summary);
  panel.append(section);
  const move = (key: string) => () => {
    select(key);
    panel.close();
  };
  if (crowd) {
    button(
      "Create private room",
      move(crypto.randomUUID().replaceAll("-", "")),
    );
    return;
  }
  const hint = document.createElement("p");
  hint.textContent =
    "Anyone with this link can join your room and see your in-game location.";
  const input = document.createElement("input");
  input.readOnly = true;
  input.value = location.href;
  input.setAttribute("aria-label", "Room invite");
  input.onclick = () => input.select();
  section.append(hint, input);
  button(
    "Copy invite link",
    async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        hint.textContent = "Invite link copied.";
      } catch {
        input.select();
        hint.textContent = "Copy the selected invite link.";
      }
    },
    true,
  );
  button("Leave private room", move(""));
}
