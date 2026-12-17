import {
  BookOpen,
  Box,
  Camera,
  Circle,
  CircleCheck,
  CircleHelp,
  CodeXml,
  Contrast,
  Layers,
  Lock,
  Maximize,
  Minimize,
  Minus,
  MousePointer2,
  Move,
  Plus,
  RotateCcw,
  Zap,
  type LucideIcon,
} from "lucide-react";

const tools = {
  pointer: MousePointer2,
  steer: Move,
  bolt: Zap,
  camera: Camera,
  layers: Layers,
  zoom: Plus,
  minus: Minus,
  reset: RotateCcw,
  full: Maximize,
  exit: Minimize,
  book: BookOpen,
  cube: Box,
};

export function Icon({ name }: { name: keyof typeof tools }) {
  const Symbol = tools[name];
  return <Symbol size={20} strokeWidth={1.5} aria-hidden="true" />;
}
export function Tool({
  icon,
  label,
  onClick,
}: {
  icon: keyof typeof tools;
  label: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className="tool" aria-label={label} title={label} onClick={onClick}>
      <Icon name={icon} />
    </button>
  );
}

const states = { "Not started": Circle, "In progress": Contrast, Complete: CircleCheck, Locked: Lock };
const types = { Reading: BookOpen, Code: CodeXml, Quiz: CircleHelp, "3D": Box };

function NamedIcon({ icon: Symbol, label }: { icon: LucideIcon; label: string }) {
  return (
    <Symbol
      size={20}
      strokeWidth={1.5}
      role="img"
      aria-label={label}
      className={label === "Complete" ? "success" : undefined}
    />
  );
}
export function StatusIcon({ state }: { state: keyof typeof states }) {
  return <NamedIcon icon={states[state]} label={state} />;
}
export function LessonTypeIcon({ type }: { type: keyof typeof types }) {
  return <NamedIcon icon={types[type]} label={type} />;
}
