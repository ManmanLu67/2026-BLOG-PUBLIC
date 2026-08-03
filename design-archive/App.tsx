import { useState, type PointerEvent as ReactPointerEvent } from "react";

type Node = {
  id: string;
  x: number;
  y: number;
  size: "sm" | "md" | "lg";
  eyebrow: string;
  label: string;
  tone?: "mint" | "soft" | "bright";
};

const nodes: Node[] = [
  { id: "gateway", x: 50, y: 11, size: "md", eyebrow: "接口", label: "网关", tone: "sage" },
  { id: "health", x: 72, y: 26, size: "md", eyebrow: "系统", label: "健康度", tone: "aqua" },
  { id: "vitality", x: 65, y: 49, size: "md", eyebrow: "活力指数", label: "+24% 活力", tone: "mint" },
  { id: "base", x: 72, y: 69, size: "sm", eyebrow: "用户", label: "社群", tone: "pale" },
  { id: "stage", x: 87, y: 64, size: "sm", eyebrow: "种子", label: "萌芽期", tone: "sage" },
  { id: "reach", x: 58, y: 94, size: "sm", eyebrow: "传播范围", label: "+15%\n触达", tone: "pale" },
  { id: "roots", x: 49, y: 83, size: "sm", eyebrow: "社会关系", label: "根系", tone: "sage" },
  { id: "canopy", x: 55, y: 69, size: "md", eyebrow: "生长计划", label: "冠层 2.0", tone: "pale" },
  { id: "engine", x: 39, y: 62, size: "md", eyebrow: "核心", label: "生长引擎", tone: "sage" },
  { id: "growth", x: 25, y: 69, size: "sm", eyebrow: "分析", label: "生长", tone: "aqua" },
  { id: "logs", x: 22, y: 85, size: "sm", eyebrow: "系统", label: "记录", tone: "mint" },
  { id: "nodes", x: 12, y: 35, size: "sm", eyebrow: "活跃", label: "节点", tone: "pale" },
  { id: "flow", x: 26, y: 25, size: "md", eyebrow: "数据", label: "养分流", tone: "pale" },
  { id: "branches", x: 39, y: 35, size: "md", eyebrow: "网络", label: "枝条", tone: "aqua" },
];

function DraggableWaterDrop() {
  const [position, setPosition] = useState({ x: 64, y: 22 });
  const [dragging, setDragging] = useState(false);

  const moveDrop = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;
    const stage = event.currentTarget.parentElement;
    if (!stage) return;
    const bounds = stage.getBoundingClientRect();
    setPosition({
      x: Math.min(94, Math.max(6, ((event.clientX - bounds.left) / bounds.width) * 100)),
      y: Math.min(93, Math.max(7, ((event.clientY - bounds.top) / bounds.height) * 100)),
    });
  };

  return (
    <button
      className={`water-drop ${dragging ? "is-dragging" : ""}`}
      style={{ left: `${position.x}%`, top: `${position.y}%` }}
      aria-label="可拖动的水滴"
      onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); setDragging(true); }}
      onPointerMove={moveDrop}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
    >
      <svg viewBox="0 0 70 96" aria-hidden="true">
        <path d="M35 8 C29 22 12 42 12 60 C12 76 22 88 35 88 C48 88 58 76 58 60 C58 42 41 22 35 8 Z" />
        <path className="drop-glint" d="M25 60 C25 51 29 43 34 37" />
      </svg>
    </button>
  );
}

export default function App() {
  const [active, setActive] = useState("lab");
  const [sunSpinning, setSunSpinning] = useState(false);

  return (
    <main className="ecosystem-page">
      <section className="ecosystem-stage" aria-label="Ecosystem Lab network">
        <svg className="nutrient-network" viewBox="0 0 1000 588" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="nutrientStroke" x1="0" x2="1"><stop stopColor="#74d7bd" stopOpacity=".12" /><stop offset=".5" stopColor="#75d7bc" stopOpacity=".64" /><stop offset="1" stopColor="#74d7bd" stopOpacity=".12" /></linearGradient>
            <filter id="flowGlow"><feGaussianBlur stdDeviation="4" /></filter>
          </defs>
          <g className="network-paths">
            {/* 主干自中心生长，分枝继续连接每一枚叶片 */}
            <path id="p-gateway" d="M500 288 C505 211 514 129 500 65" />
            <path id="p-orb-one" d="M500 65 C461 38 414 31 380 29" />
            <path id="p-health" d="M500 288 C596 247 691 191 720 153" />
            <path id="p-orb-two" d="M720 153 C747 119 759 99 760 88" />
            <path id="p-vitality" d="M500 288 C568 286 617 293 650 288" />
            <path id="p-base" d="M650 288 C684 338 709 381 720 406" />
            <path id="p-stage" d="M720 406 C775 394 834 383 870 376" />
            <path id="p-canopy" d="M500 288 C518 344 540 383 550 406" />
            <path id="p-reach" d="M550 406 C560 463 572 523 580 553" />
            <path id="p-roots" d="M500 288 C496 370 491 450 490 488" />
            <path id="p-engine" d="M500 288 C456 335 412 361 390 365" />
            <path id="p-growth" d="M390 365 C336 398 276 405 250 406" />
            <path id="p-logs" d="M250 406 C228 449 219 486 220 500" />
            <path id="p-branches" d="M500 288 C458 251 416 217 390 206" />
            <path id="p-flow" d="M390 206 C342 176 291 152 260 147" />
            <path id="p-nodes" d="M420 223 C319 214 185 207 120 206" />
            {/* 次级叶片之间的横向枝条，形成更自然的分叉网络 */}
            <path id="p-flow-branches" d="M260 147 C304 158 343 179 390 206" />
            <path id="p-growth-logs" d="M250 406 C229 443 222 471 220 500" />
            <path id="p-health-vitality" d="M720 153 C700 202 675 255 650 288" />
            <path id="p-base-stage" d="M720 406 C781 394 834 383 870 376" />
            <path id="p-canopy-reach" d="M550 406 C559 465 571 522 580 553" />
            <path id="p-roots-reach" d="M490 488 C518 522 546 543 580 553" />
          </g>
          <g className="flow-particles">
            {[["p-gateway","4.8s","0s"],["p-orb-one","3.8s",".3s"],["p-health","5.4s",".6s"],["p-orb-two","3.6s","1.2s"],["p-vitality","4.3s","1.1s"],["p-base","5.8s","1.9s"],["p-stage","4.2s",".4s"],["p-canopy","4.5s",".7s"],["p-reach","5s","1.3s"],["p-engine","5.1s","1.3s"],["p-growth","3.8s",".4s"],["p-logs","4.7s","1.4s"],["p-branches","4.6s","1.7s"],["p-flow","3.9s",".9s"],["p-nodes","5.3s","1.5s"],["p-roots","5.9s","2.2s"],["p-flow-branches","4.1s",".5s"],["p-growth-logs","4.8s","1.4s"],["p-health-vitality","4.4s",".9s"],["p-base-stage","5.2s","1.2s"],["p-canopy-reach","4.8s",".3s"],["p-roots-reach","4.5s","1.9s"]].map(([path, duration, begin]) => (
              <circle key={path} r="4" className="flow-dot">
                <animateMotion dur={duration} begin={begin} repeatCount="indefinite"><mpath href={`#${path}`} /></animateMotion>
              </circle>
            ))}
          </g>
        </svg>

        <DraggableWaterDrop />
        <button className="node node-orb lone-orb-one" aria-label="Open satellite" onClick={() => setActive("satellite-one")} />
        <button className="node node-orb lone-orb-two" aria-label="Open satellite" onClick={() => setActive("satellite-two")} />

        {nodes.map((node) => (
          <button
            key={node.id}
            className={`node node-${node.size} node-${node.tone ?? "mint"} float-${node.id} ${active === node.id ? "is-active" : ""}`}
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
            onClick={() => setActive(node.id)}
          >
            <span className="eyebrow">{node.eyebrow}</span>
            <span className="node-label">{node.label}</span>
          </button>
        ))}

        <button className={`node lab-core ${active === "lab" ? "is-active" : ""}`} onClick={() => setActive("lab")}>
          <span className="eyebrow">活跃叶片</span>
          <strong>生态<br />实验室</strong>
          <span className="status">12 项生长任务运行中</span>
          <span className="status-dot" />
        </button>

        <button
          className={`alert-node ${sunSpinning ? "is-spinning" : ""}`}
          onClick={() => {
            setActive("alert");
            setSunSpinning(false);
            requestAnimationFrame(() => setSunSpinning(true));
          }}
          onAnimationEnd={() => setSunSpinning(false)}
          aria-label="Sunlight signal"
        >
          <svg className="sketch-sun" viewBox="0 0 120 120" role="img" aria-label="手绘太阳">
            <g className="sun-rays" fill="none" strokeLinecap="round">
              <path d="M60 14 L60 28" /><path d="M83 20 L76 32" /><path d="M100 37 L88 44" />
              <path d="M106 60 L92 60" /><path d="M100 83 L88 76" /><path d="M83 100 L76 88" />
              <path d="M60 106 L60 92" /><path d="M37 100 L44 88" /><path d="M20 83 L32 76" />
              <path d="M14 60 L28 60" /><path d="M20 37 L32 44" /><path d="M37 20 L44 32" />
            </g>
            <path className="sun-swirl" d="M61 88 C80 88 91 75 91 59 C91 41 78 28 60 28 C41 28 28 41 28 60 C28 77 41 89 58 89 C72 89 81 80 81 67 C81 54 71 44 58 44 C46 44 37 52 37 64 C37 74 45 80 54 80 C62 80 68 75 68 68 C68 61 63 57 58 57 C53 57 49 60 49 65" />
          </svg>
        </button>
      </section>
    </main>
  );
}
