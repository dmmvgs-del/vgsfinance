export default function WhatsAppStickyButton() {
  const whatsappUrl =
    'https://wa.me/919848012345?text=Hello%20VGS%20Finance%2C%20I%20would%20like%20assistance%20with%20a%20loan%20enquiry.';

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with VGS Finance on WhatsApp"
      title="Chat on WhatsApp (+91 98480 12345)"
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 group flex items-center gap-2.5 cursor-pointer"
    >
      {/* Hover Label Pill (Desktop) */}
      <span className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#041E2B] text-white text-xs font-bold shadow-xl border border-slate-700/60 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 pointer-events-none whitespace-nowrap">
        <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse"></span>
        <span>WhatsApp Loan Desk</span>
      </span>

      {/* Official Green Circular Floating Button */}
      <span className="relative flex items-center justify-center w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white shadow-2xl shadow-[#25D366]/45 transition-all duration-300 group-hover:scale-110 active:scale-95">
        <span className="absolute inset-0 rounded-full bg-[#25D366]/40 animate-ping pointer-events-none"></span>
        <svg className="relative z-10 w-7 h-7 fill-white" viewBox="0 0 24 24">
          <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2zm5.79 14.07c-.24.68-1.4 1.26-1.92 1.31-.5.05-1.15.08-3.72-.98-3.28-1.35-5.38-4.66-5.54-4.88-.16-.22-1.33-1.77-1.33-3.37 0-1.6 1.05-2.39 1.42-2.73.37-.34.8-.42 1.07-.42.27 0 .53.01.76.02.24.01.56-.09.87.66.32.77 1.08 2.65 1.18 2.84.1.2.16.43.03.68-.13.25-.2.4-.4.63-.2.23-.42.51-.6.69-.2.2-.41.42-.18.82.23.4 1.02 1.68 2.19 2.72 1.5 1.33 2.76 1.75 3.16 1.95.4.2.63.17.86-.1.23-.27.99-1.15 1.25-1.55.27-.4.53-.33.9-.2.37.13 2.34 1.1 2.74 1.3.4.2.67.3.77.47.1.17.1.99-.14 1.67z" />
        </svg>
      </span>
    </a>
  );
}
