import React from "react";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  color?: string;
  children: React.ReactNode;
};

export default function RippleButton({ color = "#49e993", className = "", children, ...props }: Props) {
  const style = { ["--ripple-color"]: color } as React.CSSProperties;

  return (
    <button
      {...props}
      className={`ripple-button ${className}`}
      style={style}
    >
      <span className="ripple-content">{children}</span>
    </button>
  );
}
