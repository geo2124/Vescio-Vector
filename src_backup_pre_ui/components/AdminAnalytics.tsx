import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const AdminAnalytics: React.FC = () => {
    // Dummy data for now - will be replaced by Firestore queries
    const data = [
        { name: 'Academy A', revenue: 4000 },
        { name: 'Academy B', revenue: 3000 },
        { name: 'Academy C', revenue: 2000 },
    ];

    return (
        <div className="p-6 space-y-6">
            <h2 className="text-2xl font-black uppercase tracking-tight">SaaS Analytics</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader><CardTitle>Total Active Academies</CardTitle></CardHeader>
                    <CardContent><p className="text-4xl font-black">12</p></CardContent>
                </Card>
                <Card>
                    <CardHeader><CardTitle>Monthly Revenue</CardTitle></CardHeader>
                    <CardContent><p className="text-4xl font-black">€15,200</p></CardContent>
                </Card>
                <Card>
                    <CardHeader><CardTitle>Pending Invoices</CardTitle></CardHeader>
                    <CardContent><p className="text-4xl font-black text-amber-500">42</p></CardContent>
                </Card>
            </div>
            <Card>
                <CardHeader><CardTitle>Revenue per Academy</CardTitle></CardHeader>
                <CardContent className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="revenue" fill="#f97316" />
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    );
};
