import Image from "next/image";

export function WeltriqLoader() {
  return (
    <div
      className="weltriq-curtain fixed inset-0 z-[99999] bg-white flex items-center justify-center select-none"
      aria-hidden="true"
    >
      {/* Pristine Clean Solid White Canvas - Zero Yellow, Zero Lines */}
      <div className="relative flex items-center justify-center px-6">
        {/* Navbar Logo with Smooth "Breathe In / Breathe Out" Animation */}
        <div className="animate-logo-breathe">
          <Image
            src="/logo/weltriq-logo.svg"
            alt="WELTRIQ - Professional Roofing Solutions"
            width={320}
            height={80}
            priority
            className="h-14 sm:h-16 md:h-20 w-auto object-contain select-none"
          />
        </div>
      </div>
    </div>
  );
}
