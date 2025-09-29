"use client";

import { useState, useEffect } from 'react';
import { differenceInDays, parseISO } from 'date-fns';
import { usePolicies } from '@/hooks/use-policies';
import type { Policy } from '@/lib/types';
import { PolicyList } from '@/components/policy-list';
import { PolicyForm } from '@/components/policy-form';
import { AppHeader } from '@/components/header';
import { Button } from '@/components/ui/button';
import { FileText } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { SummaryCards } from '@/components/summary-cards';
import jsPDF from 'jspdf';

const RENEWAL_NOTICE_DAYS = 30;
const NOTIFIED_POLICIES_KEY = 'notifiedPolicies';

export type SearchFilter = 'policyNumber' | 'plan' | 'agentCode' | 'phone' | 'dob';


export default function MainPage() {
  const { policies, addPolicy, updatePolicy, deletePolicy, isLoaded } = usePolicies();
  const [isFormOpen, setFormOpen] = useState(false);
  const [policyToEdit, setPolicyToEdit] = useState<Policy | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFilter, setSearchFilter] = useState<SearchFilter>('policyNumber');
  const [filteredPolicies, setFilteredPolicies] = useState<Policy[]>([]);
  const { toast } = useToast();


  useEffect(() => {
    if (isLoaded) {
      const lowercasedQuery = searchQuery.toLowerCase();
      const filtered = policies.filter((policy) => {
        if (!lowercasedQuery) return true;

        switch (searchFilter) {
          case 'policyNumber':
            return policy.policyNumber.toLowerCase().includes(lowercasedQuery);
          case 'plan':
            return policy.plan?.toLowerCase().includes(lowercasedQuery) || false;
          case 'agentCode':
            return policy.agentCode?.toLowerCase().includes(lowercasedQuery) || false;
          case 'phone':
            return policy.phone?.toLowerCase().includes(lowercasedQuery) || false;
          case 'dob':
            const dobString = policy.dob ? new Date(policy.dob).toLocaleDateString() : '';
            return dobString.toLowerCase().includes(lowercasedQuery);
          default:
            return true;
        }
      });
      setFilteredPolicies(filtered);
    }
  }, [searchQuery, searchFilter, policies, isLoaded]);

  const handleAddNew = () => {
    setPolicyToEdit(null);
    setFormOpen(true);
  };

  const handleEdit = (policy: Policy) => {
    setPolicyToEdit(policy);
    setFormOpen(true);
  };

  const handleSavePolicy = (policyData: Omit<Policy, 'id'>) => {
    if (policyToEdit) {
      updatePolicy(policyToEdit.id, policyData);
      toast({ title: "Policy Updated", description: "Your policy has been successfully updated." });
    } else {
      addPolicy(policyData);
      toast({ title: "Policy Added", description: "Your new policy has been successfully added." });
    }

    if (policyData.renewalDate && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          toast({ title: "Renewal reminders enabled!" });
        }
      });
    }

    setFormOpen(false);
    setPolicyToEdit(null);
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !isLoaded || !('Notification' in window) || Notification.permission !== 'granted') {
      return;
    }

    const notifiedPolicies: { [key: string]: string } = JSON.parse(localStorage.getItem(NOTIFIED_POLICIES_KEY) || '{}');
    const today = new Date();

    policies.forEach(policy => {
      if (policy.renewalDate) {
        const renewalDate = parseISO(policy.renewalDate);
        const daysUntilRenewal = differenceInDays(renewalDate, today);

        if (daysUntilRenewal > 0 && daysUntilRenewal <= RENEWAL_NOTICE_DAYS) {
          const lastNotified = notifiedPolicies[policy.id];
          if (!lastNotified || differenceInDays(today, parseISO(lastNotified)) >= RENEWAL_NOTICE_DAYS) {
            new Notification('Policy Renewal Reminder', {
              body: `Your life insurance policy with ${policy.provider} (${policy.policyNumber}) is due for renewal on ${renewalDate.toLocaleDateString()}.`,
              icon: '/icon.svg',
            });
            notifiedPolicies[policy.id] = today.toISOString();
          }
        }
      }
    });

    localStorage.setItem(NOTIFIED_POLICIES_KEY, JSON.stringify(notifiedPolicies));

  }, [policies, isLoaded]);

  const requestNotificationPermission = () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      toast({ variant: "destructive", title: "Unsupported Browser", description: "This browser does not support desktop notifications." });
      return;
    }

    if (Notification.permission === 'denied') {
      toast({ 
        variant: "destructive", 
        title: "Notifications Blocked", 
        description: "To get renewal reminders, please go to your browser's settings and allow notifications for this site." 
      });
      return;
    }

    if (Notification.permission === 'granted') {
       toast({ title: "Notifications are already enabled!" });
       return;
    }

    if (Notification.permission === 'default') {
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          toast({ title: "Notifications enabled!", description: "You'll now receive renewal reminders." });
        } else if (permission === 'denied') {
          toast({ 
            variant: "destructive", 
            title: "Notifications Disabled", 
            description: "You have disabled notifications. You can enable them in your browser settings."
          });
        }
      });
    }
  };
  
  const getPolicyDetailsText = (policy: Policy) => {
    const riders = [
      { name: 'ADDB', included: policy.addb },
      { name: 'Term Rider', included: policy.termRider },
      { name: 'CIR', included: policy.cir },
      { name: 'PWB', included: policy.pwb },
    ].filter(rider => rider.included).map(r => r.name).join(', ');

    return `
      *Life Insurance Policy*
      --------------------
      *Provider:* ${policy.provider}
      *Plan:* ${policy.plan}
      *Policy Number:* ${policy.policyNumber}
      *Agent Code:* ${policy.agentCode}
      *Life Assured:* ${policy.lifeAssuredName} (Age: ${policy.age})
      ${policy.dob ? `*DOB:* ${new Date(policy.dob).toLocaleDateString()}`: ''}
      ${policy.proposer ? `*Proposer:* ${policy.proposer}`: ''}
      *Sum Assured:* ${policy.sumAssured.toLocaleString('en-IN')}
      *Beneficiary:* ${policy.beneficiary}
      *Premium:* ${policy.premium.toLocaleString('en-IN')} (${policy.mode})
      *Term:* ${policy.term} years
      *PPT:* ${policy.ppt} years
      ${policy.doc ? `*Date of Commencement:* ${new Date(policy.doc).toLocaleDateString()}`: ''}
      ${policy.renewalDate ? `*Renewal Date:* ${new Date(policy.renewalDate).toLocaleDateString()}`: ''}
      ${riders ? `*Riders:* ${riders}`: ''}
      ${policy.address ? `*Address:* ${policy.address}`: ''}
      ${policy.phone ? `*Phone:* ${policy.phone}`: ''}
      ${policy.email ? `*Email:* ${policy.email}`: ''}
      ${policy.bankAccount ? `*Bank Account:* ${policy.bankAccount}`: ''}
      ${Object.entries(policy.customFields || {}).map(([key, value]) => `*${key}:* ${value}`).join('\n')}
    `.trim().replace(/^\s+/gm, '');
  };

  const generatePdf = (doc: jsPDF, policy: Policy) => {
    doc.setFontSize(18);
    doc.text('InLifeBook Policy Summary', 105, 20, { align: 'center' });
    doc.setFontSize(14);
    doc.text(policy.provider, 105, 30, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Policy #${policy.policyNumber}`, 105, 35, { align: 'center' });
    
    doc.line(20, 40, 190, 40);

    let y = 50;
    
    const addDetail = (label: string, value: string | number | undefined | null) => {
      if (value) {
        doc.setFont('helvetica', 'bold');
        doc.text(`${label}:`, 20, y);
        doc.setFont('helvetica', 'normal');
        doc.text(String(value), 60, y);
        y += 8;
      }
    }

    addDetail('Plan', policy.plan);
    addDetail('Agent Code', policy.agentCode);
    addDetail('Life Assured', `${policy.lifeAssuredName} (Age: ${policy.age})`);
    addDetail('Date of Birth', policy.dob ? new Date(policy.dob).toLocaleDateString() : '-');
    addDetail('Proposer', policy.proposer);
    addDetail('Sum Assured', `₹ ${policy.sumAssured.toLocaleString('en-IN')}`);
    addDetail('Beneficiary', policy.beneficiary);
    addDetail('Premium', `₹ ${policy.premium.toLocaleString('en-IN')} (${policy.mode})`);
    addDetail('Policy Term', `${policy.term} years`);
    addDetail('Premium Paying Term', `${policy.ppt} years`);
    addDetail('Date of Commencement', policy.doc ? new Date(policy.doc).toLocaleDateString() : '-');
    addDetail('Renewal Date', policy.renewalDate ? new Date(policy.renewalDate).toLocaleDateString() : '-');
    
    y += 5; // Extra space
    
    const riders = [
      { name: 'ADDB', included: policy.addb },
      { name: 'Term Rider', included: policy.termRider },
      { name: 'CIR', included: policy.cir },
      { name: 'PWB', included: policy.pwb },
    ].filter(rider => rider.included).map(r => r.name).join(', ');
    
    addDetail('Riders', riders);

    y+= 5;
    
    addDetail('Address', policy.address);
    addDetail('Phone', policy.phone);
    addDetail('Email', policy.email);
    addDetail('Bank Account', policy.bankAccount);

    if (policy.customFields && Object.keys(policy.customFields).length > 0) {
      y += 5;
      doc.setFont('helvetica', 'bold');
      doc.text('Additional Details', 20, y);
      y += 8;
      Object.entries(policy.customFields).forEach(([key, value]) => {
        addDetail(key, value);
      });
    }
  };

  const handleExportAllPdf = () => {
    const policiesToExport = filteredPolicies.length > 0 ? filteredPolicies : policies;
    if (policiesToExport.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Policies to Export',
        description: 'Add a policy before exporting.',
      });
      return;
    }

    const doc = new jsPDF();
    
    policiesToExport.forEach((policy, index) => {
      if (index > 0) {
        doc.addPage();
      }
      generatePdf(doc, policy);
    });

    doc.save('inlifebook_policies.pdf');
    toast({
      title: 'Export Successful',
      description: 'Your policy data has been downloaded as a PDF file.',
    });
  };

  const handleExportSinglePdf = (policy: Policy) => {
    const doc = new jsPDF();
    generatePdf(doc, policy);
    doc.save(`inlifebook_${policy.policyNumber}.pdf`);
    toast({
      title: 'Export Successful',
      description: `Policy ${policy.policyNumber} has been downloaded as a PDF file.`,
    });
  };
  
  const handleShare = async (policy: Policy) => {
    const policyDetails = getPolicyDetailsText(policy);

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Life Insurance Policy: ${policy.provider}`,
          text: policyDetails,
        });
      } catch (error) {
        // Silently ignore all errors from navigator.share.
      }
    } else {
      try {
        await navigator.clipboard.writeText(policyDetails);
        toast({ title: 'Copied to Clipboard', description: 'Policy details have been copied.' });
      } catch (error) {
        console.error('Copy failed:', error);
        toast({ variant: "destructive", title: "Copy Failed", description: "Could not copy policy details." });
      }
    }
  };

  const handleShareToWhatsapp = (policy: Policy) => {
    const policyDetails = getPolicyDetailsText(policy);
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(policyDetails)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleExportCsv = () => {
    const policiesToExport = filteredPolicies.length > 0 ? filteredPolicies : policies;
    if (policiesToExport.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Policies to Export',
        description: 'Add a policy before exporting.',
      });
      return;
    }

    const headers = [
      'ID', 'Provider', 'Plan', 'Policy Number', 'Agent Code', 'Life Assured Name', 'Age', 'DOB', 'Proposer',
      'Sum Assured', 'Beneficiary', 'Premium', 'Mode', 'Term', 'PPT', 'DOC', 'Renewal Date',
      'ADDB', 'Term Rider', 'CIR', 'PWB', 'Address', 'Phone', 'Email', 'Bank Account',
      'Custom Fields'
    ];

    const escapeCsvCell = (cell: any) => {
      if (cell === null || cell === undefined) {
        return '';
      }
      const cellStr = String(cell);
      if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
        return `"${cellStr.replace(/"/g, '""')}"`;
      }
      return cellStr;
    };

    const policyToCsv = (policy: Policy) => {
      const customFields = Object.entries(policy.customFields || {})
        .map(([k, v]) => `${k}: ${v}`)
        .join('; ');

      const row = [
        policy.id,
        policy.provider,
        policy.plan,
        policy.policyNumber,
        policy.agentCode,
        policy.lifeAssuredName,
        policy.age,
        policy.dob ? new Date(policy.dob).toLocaleDateString() : '',
        policy.proposer,
        policy.sumAssured,
        policy.beneficiary,
        policy.premium,
        policy.mode,
        policy.term,
        policy.ppt,
        policy.doc ? new Date(policy.doc).toLocaleDateString() : '',
        policy.renewalDate ? new Date(policy.renewalDate).toLocaleDateString() : '',
        policy.addb,
        policy.termRider,
        policy.cir,
        policy.pwb,
        policy.address,
        policy.phone,
        policy.email,
        policy.bankAccount,
        customFields,
      ];
      return row.map(escapeCsvCell).join(',');
    };

    const csvContent = [
      headers.join(','),
      ...policiesToExport.map(policyToCsv)
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'inlifebook_policies.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: 'Export Successful',
      description: 'Your policy data has been downloaded as a CSV file.',
    });
  };

  const policiesToShow = searchQuery ? filteredPolicies : policies;

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader 
        onAddPolicy={handleAddNew} 
        onEnableNotifications={requestNotificationPermission} 
        onExportCsv={handleExportCsv}
        onExportPdf={handleExportAllPdf}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchFilter={searchFilter}
        setSearchFilter={setSearchFilter}
      />
      <main className="flex-1 p-4 md:p-8 print:p-0">
        <div className="max-w-7xl mx-auto">
          {isLoaded && policies.length > 0 ? (
            <div className="space-y-8">
              <SummaryCards policies={policies} />
              <PolicyList 
                policies={policiesToShow} 
                onEdit={handleEdit} 
                onDelete={deletePolicy} 
                onShare={handleShare}
                onShareToWhatsapp={handleShareToWhatsapp}
                onExportPdf={handleExportSinglePdf}
                searchQuery={searchQuery}
              />
            </div>
          ) : (
            <div className="text-center py-20 px-4 flex flex-col items-center">
              <div className="bg-primary/20 p-4 rounded-full mb-4">
                <FileText className="w-12 h-12 text-primary" />
              </div>
              <h2 className="text-2xl font-bold mb-2">No Policies Yet</h2>
              <p className="text-muted-foreground mb-6 max-w-md">
                Get started by adding your first life insurance policy. Keep all your important records in one secure place.
              </p>
              <Button onClick={handleAddNew}>Add Your First Policy</Button>
            </div>
          )}
        </div>
      </main>
      <PolicyForm
        isOpen={isFormOpen}
        onClose={() => setFormOpen(false)}
        onSave={handleSavePolicy}
        policy={policyToEdit}
      />
    </div>
  );
}
