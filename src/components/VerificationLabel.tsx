import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileCheck2,
  HelpCircle,
  Layers,
} from 'lucide-react';

export function VerificationLabel({ status }: { status: string }) {
  const normalized = status.toUpperCase();

  switch (normalized) {
    case 'VERIFIED':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#084868] whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#084868] shrink-0" aria-hidden="true" />
          <span>Verified</span>
        </span>
      );
    case 'CORROBORATED':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#2592B1] whitespace-nowrap">
          <Layers className="w-3.5 h-3.5 text-[#2592B1] shrink-0" aria-hidden="true" />
          <span>Corroborated</span>
        </span>
      );
    case 'DISPUTED':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-amber-800 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
          <span>Disputed</span>
        </span>
      );
    case 'OUTDATED':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-600 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
          <span>Outdated</span>
        </span>
      );
    case 'PENDING':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#9A7426] whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 text-[#BB9445] shrink-0" aria-hidden="true" />
          <span>Pending Review</span>
        </span>
      );
    case 'UNVERIFIED':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 whitespace-nowrap">
          <HelpCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
          <span>Unverified</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 whitespace-nowrap">
          <FileCheck2 className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />
          <span>Published</span>
        </span>
      );
  }
}
