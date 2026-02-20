import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { useAddCompany, useGetCompany } from '../hooks/useQueries';
import { toast } from 'sonner';
import type { CompanyDetails } from '../backend';

export default function CompanyDetailsPage() {
  const [companyName, setCompanyName] = useState('');
  const [formData, setFormData] = useState<CompanyDetails>({
    name: '',
    address: '',
    phoneNumber: '',
    contactPerson: ''
  });

  const { data: company, refetch } = useGetCompany(companyName);
  const addCompany = useAddCompany();

  useEffect(() => {
    if (company) {
      setFormData(company);
    }
  }, [company]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addCompany.mutateAsync(formData);
      toast.success('Company details saved successfully!');
      setCompanyName(formData.name);
      refetch();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save company details');
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Company Details</h1>
        <p className="text-muted-foreground">Manage your company information</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Company Information</CardTitle>
          <CardDescription>
            Enter your company details that will be used across the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Company Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter company name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Full Address *</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Enter complete address"
                rows={3}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                placeholder="Enter phone number"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact">Contact Person *</Label>
              <Input
                id="contact"
                value={formData.contactPerson}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                placeholder="Enter contact person name"
                required
              />
            </div>

            <Button type="submit" disabled={addCompany.isPending} className="w-full">
              {addCompany.isPending ? 'Saving...' : 'Save Company Details'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
