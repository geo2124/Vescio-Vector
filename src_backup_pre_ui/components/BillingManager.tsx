import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { CreditCard, Banknote, AlertCircle } from 'lucide-react';

export const BillingManager: React.FC = () => {
    return (
        <div className="p-6 space-y-6">
            <h2 className="text-2xl font-black uppercase tracking-tight">Billing Configuration</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader><CardTitle>Automated Billing (Stripe)</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-3 p-4 bg-zinc-50 dark:bg-zinc-800 rounded-xl">
                            <CreditCard className="text-orange-500" />
                            <p className="text-sm font-bold">Stripe Connected: <span className="text-emerald-500">Active</span></p>
                        </div>
                        <Button className="w-full">Manage Stripe Dashboard</Button>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader><CardTitle>Manual / Cash Payments</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-3 p-4 bg-zinc-50 dark:bg-zinc-800 rounded-xl">
                            <Banknote className="text-emerald-500" />
                            <p className="text-sm font-bold">Manual Mode: <span className="text-zinc-500">Enabled</span></p>
                        </div>
                        <Button variant="secondary" className="w-full">View Pending Manual Payments</Button>
                    </CardContent>
                </Card>
            </div>
             <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900 rounded-2xl flex gap-3 text-amber-800 dark:text-amber-200">
                <AlertCircle className="shrink-0" />
                <p className="text-xs font-bold uppercase">Note: Enabling auto-suspend will automatically lock accounts with overdue invoices based on your grace period settings.</p>
            </div>
        </div>
    );
};
