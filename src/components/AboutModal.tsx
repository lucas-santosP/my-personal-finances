import { IconBrandGithub } from "@tabler/icons-react";
import { Button } from "./Button";
import { LogoMark } from "./LogoMark";
import { MiniModal } from "./MiniModal";

const REPOSITORY_URL = "https://github.com/lucas-santosP/my-personal-finances";

const STACK = [
  { name: "React", detail: "interface" },
  { name: "Vite", detail: "build tooling" },
  { name: "Firebase", detail: "sign-in & cloud sync" },
];

interface Props {
  onClose: () => void;
}

export function AboutModal({ onClose }: Props) {
  return (
    <MiniModal onClose={onClose} className="max-w-md">
      <div className="flex items-center gap-3 mb-4">
        <LogoMark size={40} className="rounded-[10px] flex-shrink-0" />
        <div className="min-w-0">
          <p className="text-base font-bold" style={{ color: "var(--color-text-primary)" }}>
            My Finances
          </p>
          <p className="text-xs font-medium" style={{ color: "var(--color-text-muted)" }}>
            Open source personal finance tracker
          </p>
        </div>
      </div>

      <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--color-text-secondary)" }}>
        A simple way to track monthly income and expenses, with cloud sync across devices. The source code is public on GitHub — feel free to explore
        it, open issues or suggest improvements.
      </p>

      <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--color-text-secondary)" }}>
        The look is a nod to the Aero era of Windows Vista and 7: glossy glass surfaces, soft sky blues and light reflections, brought back to a
        modern web app.
      </p>

      <p className="text-[10px] font-semibold uppercase tracking-widest mb-2" style={{ color: "var(--color-text-muted)" }}>
        Built with
      </p>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 mb-5">
        {STACK.map((tech) => (
          <li key={tech.name} className="text-xs leading-snug">
            <span className="font-semibold" style={{ color: "var(--color-text-primary)" }}>
              {tech.name}
            </span>{" "}
            <span style={{ color: "var(--color-text-muted)" }}>· {tech.detail}</span>
          </li>
        ))}
      </ul>

      <div className="flex justify-end gap-2">
        <Button onClick={onClose}>Close</Button>
        <a href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer" className="btn-aero no-underline">
          <IconBrandGithub size={14} />
          View on GitHub
        </a>
      </div>
    </MiniModal>
  );
}
