import { page, container } from "./shared";

const items = [
  ["fa-store", "Local Shops"],
  ["fa-briefcase", "Agencies"],
  ["fa-graduation-cap", "Coaches"],
  ["fa-house", "Real Estate"],
  ["fa-stethoscope", "Clinics"],
];

function Options() {
  return (
    <div className={`${page} border-y border-[#dfe5ec] bg-white py-[22px]`}>
      <div
        className={`${container} flex flex-wrap justify-center gap-[30px] text-[13px] font-bold text-[#68798a]`}
      >
        {items.map(([icon, label]) => (
          <span key={label} className="flex items-center gap-2">
            <i className={`fas ${icon} text-[#226db4]`} /> {label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default Options;
