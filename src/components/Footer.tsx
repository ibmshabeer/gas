import { THINGSPEAK_CHANNEL_ID } from '../utils/thingspeak';

export function Footer() {
  return (
    <footer className="w-full bg-[#D50000] text-[#FFD600] border-t-4 border-[#111111] mt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
        <p className="font-display text-sm sm:text-base font-bold tracking-wide text-[#FFD600]">
          Developed Using ESP32 DevKit V1, LED and ThingSpeak IoT Cloud.
        </p>
        <p className="font-mono text-xs text-[#FFF59D]">
          Channel ID: {THINGSPEAK_CHANNEL_ID} &middot; Field 1: LED Status
        </p>
      </div>
    </footer>
  );
}
