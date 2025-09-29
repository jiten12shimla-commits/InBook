
"use client";

import { Button } from "@/components/ui/button";
import { InLifeBookIcon } from "@/components/icons";
import { Plus, Bell, Download, FileDown, Search, X, MoreVertical, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import type { SearchFilter } from "@/app/main-page";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";

type AppHeaderProps = {
  onAddPolicy: () => void;
  onEnableNotifications: () => void;
  onExportCsv: () => void;
  onExportPdf: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchFilter: SearchFilter;
  setSearchFilter: (filter: SearchFilter) => void;
};

const filterDisplayNames: Record<SearchFilter, string> = {
  policyNumber: 'Policy No.',
  plan: 'Plan',
  agentCode: 'Agent Code',
  phone: 'Phone',
  dob: 'DOB',
};


export function AppHeader({ 
  onAddPolicy, 
  onEnableNotifications, 
  onExportCsv, 
  onExportPdf, 
  searchQuery, 
  setSearchQuery,
  searchFilter,
  setSearchFilter,
}: AppHeaderProps) {
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const { logout } = useAuth();

  const searchPlaceholder = `Search by ${filterDisplayNames[searchFilter]}...`;

  const searchBar = (
    <div className="flex-1 flex gap-2">
      <Select value={searchFilter} onValueChange={(value) => setSearchFilter(value as SearchFilter)}>
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="Search by" />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(filterDisplayNames).map(([key, value]) => (
             <SelectItem key={key} value={key}>{value}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder={searchPlaceholder}
          className="pl-9"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
    </div>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 print:hidden">
      <div className="container flex h-16 items-center">
        <div className="mr-4 hidden items-center md:flex">
          <InLifeBookIcon className="h-8 w-8 mr-2 text-primary" />
          <h1 className="text-xl font-bold tracking-tight">InLifeBook</h1>
        </div>
        
        {isSearchVisible ? (
          <div className="flex w-full items-center gap-2">
            {searchBar}
            <Button variant="ghost" size="icon" onClick={() => {setIsSearchVisible(false); setSearchQuery('');}}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-center md:hidden">
                <InLifeBookIcon className="h-8 w-8 mr-2 text-primary" />
                <h1 className="text-xl font-bold tracking-tight">InLifeBook</h1>
            </div>
            <div className="flex flex-1 items-center justify-end space-x-2">
              <div className="hidden md:flex w-full max-w-md">
                {searchBar}
              </div>
               <Button variant="ghost" size="icon" onClick={() => setIsSearchVisible(true)} className="md:hidden">
                <Search className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={onEnableNotifications} aria-label="Enable Notifications">
                <Bell className="h-5 w-5" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="More options">
                    <MoreVertical className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={onExportCsv}>
                    <FileDown className="mr-2 h-4 w-4" />
                    <span>Export as CSV</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onExportPdf}>
                    <FileDown className="mr-2 h-4 w-4" />
                    <span>Export as PDF</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log Out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button onClick={onAddPolicy} className="hidden sm:flex">
                <Plus className="mr-2 h-4 w-4" />
                Add Policy
              </Button>
               <Button onClick={onAddPolicy} size="icon" className="sm:hidden" aria-label="Add Policy">
                <Plus className="h-5 w-5" />
              </Button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
