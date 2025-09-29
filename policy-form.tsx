"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import type { z } from "zod";
import { format, parseISO, differenceInYears } from "date-fns";
import { CalendarIcon, PlusCircle, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { policySchema } from "@/lib/schemas";
import type { Policy } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";

type PolicyFormProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: z.infer<typeof policySchema>) => void;
  policy: Policy | null;
};

const getDefaultValues = (policy: Policy | null) => {
    const customFieldsArray = policy?.customFields ? Object.entries(policy.customFields).map(([key, value]) => ({ key, value })) : [];
    
    return {
      provider: policy?.provider || "",
      plan: policy?.plan || "",
      policyNumber: policy?.policyNumber || "",
      agentCode: policy?.agentCode || "",
      sumAssured: policy?.sumAssured || 0,
      beneficiary: policy?.beneficiary || "",
      premium: policy?.premium || 0,
      renewalDate: policy?.renewalDate ? parseISO(policy.renewalDate) : undefined,
      doc: policy?.doc ? parseISO(policy.doc) : undefined,
      dob: policy?.dob ? parseISO(policy.dob) : undefined,
      customFields: customFieldsArray.length > 0 ? customFieldsArray : [{ key: "", value: "" }],
      lifeAssuredName: policy?.lifeAssuredName || "",
      age: policy?.age || 0,
      proposer: policy?.proposer || "",
      term: policy?.term || 0,
      ppt: policy?.ppt || 0,
      mode: policy?.mode || "Yearly",
      addb: policy?.addb || false,
      termRider: policy?.termRider || false,
      cir: policy?.cir || false,
      pwb: policy?.pwb || false,
      address: policy?.address || "",
      phone: policy?.phone || "",
      email: policy?.email || "",
      bankAccount: policy?.bankAccount || "",
    };
};

export function PolicyForm({ isOpen, onClose, onSave, policy }: PolicyFormProps) {
  const form = useForm<z.infer<typeof policySchema>>({
    resolver: zodResolver(policySchema),
    defaultValues: getDefaultValues(policy),
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "customFields",
  });
  
  const [isLifeAssuredMinor, setLifeAssuredMinor] = useState(false);
  
  const age = form.watch("age");
  const dob = form.watch("dob");

  useEffect(() => {
    if (dob) {
      const calculatedAge = differenceInYears(new Date(), dob);
      form.setValue('age', calculatedAge, { shouldValidate: true });
    }
  }, [dob, form]);

  useEffect(() => {
    setLifeAssuredMinor(age < 18);
  }, [age]);


  useEffect(() => {
    if (isOpen) {
      const defaultValues = getDefaultValues(policy);
      form.reset(defaultValues);
      setLifeAssuredMinor(defaultValues.age < 18);
    }
  }, [policy, form, isOpen]);

  function onSubmit(values: z.infer<typeof policySchema>) {
    const customFieldsObject = (values.customFields || [])
      .filter(field => field.key && field.value)
      .reduce((obj, field) => {
        obj[field.key] = field.value;
        return obj;
      }, {} as Record<string, string>);

    const dataToSave = {
        ...values,
        renewalDate: values.renewalDate ? values.renewalDate.toISOString() : undefined,
        doc: values.doc ? values.doc.toISOString() : undefined,
        dob: values.dob ? values.dob.toISOString() : undefined,
        customFields: customFieldsObject
    };
    onSave(dataToSave as any); // Type casting due to date object vs string and customFields transformation
  }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="sm:max-w-lg w-full flex flex-col">
        <SheetHeader>
          <SheetTitle>{policy ? "Edit Life Insurance Policy" : "Add New Life Insurance Policy"}</SheetTitle>
          <SheetDescription>
            {policy ? "Update the details of your life insurance policy." : "Fill in the details for your new life insurance policy."}
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto pr-6 -mr-6 pl-1">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
              <FormField
                control={form.control}
                name="provider"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Insurance Provider</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., InLifeBook Inc." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="plan"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Plan</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Term Plan" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="policyNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Policy Number</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., ILB-987654" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="agentCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Agent Code</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., AG-12345" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                  control={form.control}
                  name="lifeAssuredName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Life Assured's Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Jane Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="dob"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date of Birth</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            captionLayout="dropdown-buttons"
                            fromYear={1900}
                            toYear={new Date().getFullYear()}
                            disabled={(date) => date > new Date()}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormDescription>
                        The age will be calculated automatically.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Life Assured's Age</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 35" {...field} readOnly />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              {isLifeAssuredMinor && (
                <FormField
                  control={form.control}
                  name="proposer"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Proposer</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., John Doe (Guardian)" {...field} />
                      </FormControl>
                      <FormDescription>
                        Required as the life assured is a minor.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              <FormField
                control={form.control}
                name="sumAssured"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sum Assured (₹)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 500000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="beneficiary"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Beneficiary</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Jane Doe" {...field} />
                    </FormControl>
                     <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="premium"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Premium Amount (₹)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 2500" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="term"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Policy Term (Years)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 20" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="ppt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Premium Paying Term</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 15" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="mode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mode of Premium</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a mode" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Yearly">Yearly</SelectItem>
                        <SelectItem value="Half-yearly">Half-yearly</SelectItem>
                        <SelectItem value="Quarterly">Quarterly</SelectItem>
                        <SelectItem value="Monthly">Monthly</SelectItem>
                        <SelectItem value="Single">Single</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div>
                <FormLabel>Riders / Benefits</FormLabel>
                <div className="space-y-2 pt-2">
                   <FormField
                    control={form.control}
                    name="addb"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-3">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <FormLabel className="font-normal">
                          Accidental Death & Dismemberment Benefit (ADDB)
                        </FormLabel>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="termRider"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-3">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <FormLabel className="font-normal">
                          Term Rider
                        </FormLabel>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="cir"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-3">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <FormLabel className="font-normal">
                          Critical Illness Rider (CIR)
                        </FormLabel>
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="pwb"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-3">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <FormLabel className="font-normal">
                          Premium Waiver Benefit (PWB)
                        </FormLabel>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
               <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., 123 Main St, Anytown" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., +91 98765 43210" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., a.b@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bankAccount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bank Account Details</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Acct No: 123456789, Bank Name, IFSC" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="doc"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date of Commencement (Optional)</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormDescription>
                      The start date of the policy.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="renewalDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Next Renewal Date (Optional)</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormDescription>
                      Set a reminder for your policy renewal.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div>
                <FormLabel>Additional Details</FormLabel>
                <div className="space-y-4 pt-2">
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex gap-2 items-start">
                      <FormField
                        control={form.control}
                        name={`customFields.${index}.key`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                             <FormControl>
                                <Input placeholder="Field Name" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                       <FormField
                        control={form.control}
                        name={`customFields.${index}.value`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                             <FormControl>
                                <Input placeholder="Value" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="mt-1 shrink-0">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => append({ key: "", value: "" })}
                  >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Custom Field
                  </Button>
                </div>
              </div>

            </form>
          </Form>
        </div>
        <SheetFooter className="pt-4 mt-auto">
          <SheetClose asChild>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </SheetClose>
          <Button onClick={form.handleSubmit(onSubmit)} type="submit">Save Policy</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
