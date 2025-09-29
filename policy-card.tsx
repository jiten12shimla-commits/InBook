"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button";
import type { Policy } from "@/lib/types";
import {
  Shield,
  CalendarDays,
  MoreVertical,
  Pencil,
  Trash2,
  Users,
  Share2,
  CheckCircle2,
  Plus,
  User,
  Activity,
  Calendar,
  Repeat,
  Wallet,
  FileDown,
  Cake,
  Play,
  Briefcase,
} from "lucide-react";
import { useState } from "react";
import { format, parseISO } from 'date-fns';
import { Badge } from "@/components/ui/badge";
import { WhatsappIcon } from "@/components/icons";

type PolicyCardProps = {
  policy: Policy;
  onEdit: (policy: Policy) => void;
  onDelete: (id: string) => void;
  onShare: (policy: Policy) => void;
  onShareToWhatsapp: (policy: Policy) => void;
  onExportPdf: (policy: Policy) => void;
};

export function PolicyCard({ policy, onEdit, onDelete, onShare, onShareToWhatsapp, onExportPdf }: PolicyCardProps) {
  const [isDeleteAlertOpen, setDeleteAlertOpen] = useState(false);

  const handleDelete = () => {
    onDelete(policy.id);
    setDeleteAlertOpen(false);
  };

  const riders = [
    { name: 'ADDB', included: policy.addb },
    { name: 'Term Rider', included: policy.termRider },
    { name: 'CIR', included: policy.cir },
    { name: 'PWB', included: policy.pwb },
  ].filter(rider => rider.included);
  
  return (
    <>
      <Card className="flex flex-col h-full transition-all hover:shadow-md break-inside-avoid print:shadow-none print:border">
        <CardHeader className="flex-row items-start gap-4">
          <div className="flex-1">
            <CardTitle className="text-lg font-bold">{policy.provider}</CardTitle>
            <CardDescription className="font-semibold">{policy.plan}</CardDescription>
            <CardDescription className="font-semibold">{policy.policyNumber}</CardDescription>
            <CardDescription className="text-xs text-muted-foreground mt-1 font-semibold">
              Agent: {policy.agentCode}
            </CardDescription>
            <CardDescription className="text-xs text-muted-foreground mt-1 font-semibold">
              Life Assured: {policy.lifeAssuredName} ({policy.age} yrs)
            </CardDescription>
            {policy.proposer && (
               <CardDescription className="text-xs text-muted-foreground mt-1 font-semibold">
                Proposer: {policy.proposer}
               </CardDescription>
            )}
          </div>
          <div className="flex items-center print:hidden">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onShareToWhatsapp(policy)}>
              <WhatsappIcon className="h-5 w-5 text-green-500" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(policy)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  <span>Edit</span>
                </DropdownMenuItem>
                 <DropdownMenuItem onClick={() => onShare(policy)}>
                  <Share2 className="mr-2 h-4 w-4" />
                  <span>Share / Copy</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onExportPdf(policy)}>
                  <FileDown className="mr-2 h-4 w-4" />
                  <span>Export as PDF</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setDeleteAlertOpen(true)} className="text-destructive focus:text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  <span>Delete</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className="flex-1 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold text-foreground">Sum Assured</p>
                <p className="text-foreground font-semibold">{policy.sumAssured.toLocaleString('en-IN')}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Users className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold text-foreground">Beneficiary</p>
                <p className="text-foreground font-semibold">{policy.beneficiary}</p>
              </div>
            </div>
             <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold text-foreground">Term</p>
                <p className="text-foreground font-semibold">{policy.term} years</p>
              </div>
            </div>
             <div className="flex items-start gap-3">
              <Wallet className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold text-foreground">PPT</p>
                <p className="text-foreground font-semibold">{policy.ppt} years</p>
              </div>
            </div>
             <div className="flex items-start gap-3">
              <Repeat className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold text-foreground">Mode</p>
                <p className="text-foreground font-semibold">{policy.mode}</p>
              </div>
            </div>
             {policy.dob && (
              <div className="flex items-start gap-3">
                <Cake className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-bold text-foreground">DOB</p>
                  <p className="text-foreground font-semibold">{format(parseISO(policy.dob), 'MMM d, yyyy')}</p>
                </div>
              </div>
            )}
             {policy.doc && (
              <div className="flex items-start gap-3">
                <Play className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-bold text-foreground">DOC</p>
                  <p className="text-foreground font-semibold">{format(parseISO(policy.doc), 'MMM d, yyyy')}</p>
                </div>
              </div>
            )}
          </div>
          
          {riders.length > 0 && (
            <div className="flex items-start gap-3">
              <Plus className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
               <div className="flex-1">
                <p className="text-sm font-bold text-foreground">Riders & Benefits</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {riders.map((rider) => (
                    <Badge key={rider.name} variant="secondary" className="font-semibold">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      {rider.name}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}

          {policy.customFields && Object.keys(policy.customFields).length > 0 && (
            <div className="space-y-2 pt-2 border-t">
              {Object.entries(policy.customFields).map(([key, value]) => (
                <div key={key} className="text-sm">
                  <p className="font-bold">{key}</p>
                  <p className="text-muted-foreground font-semibold">{value}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between items-center bg-muted/50 p-4 rounded-b-lg print:hidden">
          <div className="flex items-center text-sm font-bold">
            {policy.premium.toLocaleString('en-IN')}
            <span className="text-xs font-semibold text-muted-foreground ml-1">/ premium</span>
          </div>
          {policy.renewalDate && (
            <div className="flex items-center text-sm text-muted-foreground font-semibold">
              <CalendarDays className="h-4 w-4 mr-1.5" />
              <span>{format(parseISO(policy.renewalDate), 'MMM d, yyyy')}</span>
            </div>
          )}
        </CardFooter>
      </Card>
      
      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              policy for <span className="font-semibold">{policy.provider} ({policy.policyNumber})</span>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
