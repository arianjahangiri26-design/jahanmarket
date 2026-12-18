export default function BotanicalBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-50 overflow-hidden bg-[#FAF9F5]"
    >
      {/* Organic Forest Green orb */}
      <div className="animate-ambient-1 absolute -right-24 -top-24 h-[480px] w-[480px] rounded-full bg-[#2D5A3C]/[0.08] blur-[110px] md:h-[650px] md:w-[650px]" />

      {/* Warm Terracotta subtle orb */}
      <div className="animate-ambient-2 absolute -left-20 top-1/3 h-[420px] w-[420px] rounded-full bg-[#C86D51]/[0.06] blur-[120px] md:h-[580px] md:w-[580px]" />

      {/* Fresh Olive Green orb */}
      <div className="animate-ambient-3 absolute -bottom-32 right-1/4 h-[500px] w-[500px] rounded-full bg-[#3A6B4E]/[0.08] blur-[130px] md:h-[700px] md:w-[700px]" />

      {/* Subtle organic noise/mesh overlay for rich depth */}
      <div className="absolute inset-0 bg-[radial-gradient(#2D5A3C_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.035]" />
    </div>
  );
}
