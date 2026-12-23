const base = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

export const Arrow = () => (<svg {...base} width={12} height={12}><path d="M7 17L17 7M8 7h9v9" /></svg>);
export const Chevron = () => (<svg {...base} className="chev"><path d="M6 9l6 6 6-6" /></svg>);
export const Copy = () => (<svg {...base}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 012-2h9" /></svg>);
