interface WaveDividerProps {
  fillClassName?: string;
  flip?: boolean;
}

export function WaveDivider({
  fillClassName = "fill-[#fffdf7]",
  flip = false,
}: WaveDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden leading-none ${flip ? "rotate-180" : ""}`}
    >
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className="block h-8 w-full sm:h-12"
      >
        <path
          d="M0,32 C240,74 480,0 720,34 C960,68 1200,10 1440,38 L1440,72 L0,72 Z"
          className={fillClassName}
        />
      </svg>
    </div>
  );
}

