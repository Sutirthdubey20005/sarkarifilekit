import Link from "next/link";

const TOOL_LINKS = [
  { href: "/exam-pack-builder", label: "Exam Pack Builder" },
  { href: "/tools/photo-resizer", label: "Photo Resizer" },
  { href: "/tools/signature-resizer", label: "Signature Cleaner" },
  { href: "/tools/background-remover", label: "Background Remover" },
  { href: "/tools/format-converter", label: "Format Converter" },
  { href: "/tools/pdf-tools", label: "PDF Tools" },
  { href: "/tools/age-calculator", label: "Age Calculator" },
  { href: "/exams", label: "Exams" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-900">
                SarkariFileKit
              </span>
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#059669]">
                Client-Side Only
              </span>
            </div>
            <p className="text-sm font-medium text-slate-600">
              Every File. Every Form. Ready.
            </p>
            <p className="text-xs leading-relaxed text-slate-500">
              Built for Indian competitive exam applicants. All image resizing,
              signature cleanup, and PDF formatting happens directly inside your
              browser.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:gap-12">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Tools
              </h2>
              <ul className="mt-3 space-y-2">
                {TOOL_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-600 transition-colors hover:text-[#1D4ED8]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Legal &amp; Trust
              </h2>
              <ul className="mt-3 space-y-2">
                <li>
                  <Link
                    href="/privacy"
                    className="text-sm text-slate-600 transition-colors hover:text-[#1D4ED8]"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/disclaimer"
                    className="text-sm text-slate-600 transition-colors hover:text-[#1D4ED8]"
                  >
                    Disclaimer
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5">
          <p className="text-xs leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-800">
              Non-Affiliation Notice:
            </span>{" "}
            SarkariFileKit is an independent student utility tool and is not
            affiliated with UPSC, SSC, NTA, IBPS, or any Government of India
            body.
          </p>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© 2026 SarkariFileKit. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link
              href="/privacy"
              className="transition-colors hover:text-[#1D4ED8]"
            >
              Privacy
            </Link>
            <Link
              href="/disclaimer"
              className="transition-colors hover:text-[#1D4ED8]"
            >
              Disclaimer
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
