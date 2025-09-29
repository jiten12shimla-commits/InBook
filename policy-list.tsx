"use client";

import type { Policy } from "@/lib/types";
import { PolicyCard } from "./policy-card";

type PolicyListProps = {
  policies: Policy[];
  onEdit: (policy: Policy) => void;
  onDelete: (id: string) => void;
  onShare: (policy: Policy) => void;
  onShareToWhatsapp: (policy: Policy) => void;
  onExportPdf: (policy: Policy) => void;
  searchQuery: string;
};

export function PolicyList({ policies, onEdit, onDelete, onShare, onShareToWhatsapp, onExportPdf, searchQuery }: PolicyListProps) {
  const sortedPolicies = [...policies].sort((a, b) => {
    if (a.renewalDate && b.renewalDate) {
      return new Date(a.renewalDate).getTime() - new Date(b.renewalDate).getTime();
    }
    if (a.renewalDate) return -1;
    if (b.renewalDate) return 1;
    return 0;
  });

  if (sortedPolicies.length === 0 && searchQuery) {
    return (
        <div className="text-center py-20 px-4">
            <h2 className="text-2xl font-bold mb-2">No Matching Policies</h2>
            <p className="text-muted-foreground">Try adjusting your search terms.</p>
        </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 policy-card-grid">
      {sortedPolicies.map((policy) => (
        <PolicyCard 
          key={policy.id} 
          policy={policy} 
          onEdit={onEdit} 
          onDelete={onDelete} 
          onShare={onShare}
          onShareToWhatsapp={onShareToWhatsapp}
          onExportPdf={onExportPdf}
        />
      ))}
    </div>
  );
}
