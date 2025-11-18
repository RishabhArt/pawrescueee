import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface NGO {
  id?: number;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  description?: string;
  services?: string;
  website?: string;
}

const NGODashboard: React.FC = () => {
  const [ngos, setNgos] = useState<NGO[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<NGO | null>(null);
  const [form, setForm] = useState<NGO>({ name: '', phone: '', email: '', address: '', city: '', description: '', services: '', website: '' });

  useEffect(() => {
    fetchNGOs();
  }, []);

  const fetchNGOs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ngos?limit=100');
      if (!res.ok) throw new Error(`Failed to load NGOs: ${res.status}`);
      const data = await res.json();
      setNgos(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('fetchNGOs error', err);
      toast.error('Failed to load NGOs from server — using local data.');
      const local = localStorage.getItem('mock_ngos');
      if (local) setNgos(JSON.parse(local));
      else setNgos([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditing(null);
    setForm({ name: '', phone: '', email: '', address: '', city: '', description: '', services: '', website: '' });
    setOpen(true);
  };

  const handleEdit = (ngo: NGO) => {
    setEditing(ngo);
    setForm({ ...(ngo as NGO) });
    setOpen(true);
  };

  const handleDelete = async (ngo: NGO) => {
    if (!ngo.id) return;
    if (!confirm(`Delete NGO "${ngo.name}"? This cannot be undone.`)) return;
    try {
      try {
        const res = await fetch(`/api/ngos?id=${ngo.id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error(`Delete failed ${res.status}`);
        toast.success('NGO deleted');
        setNgos(prev => prev.filter(n => n.id !== ngo.id));
      } catch (err) {
        const local = JSON.parse(localStorage.getItem('mock_ngos') || '[]');
        const updated = local.filter((n: any) => n.id !== ngo.id);
        localStorage.setItem('mock_ngos', JSON.stringify(updated));
        setNgos(updated);
        toast.success('NGO deleted locally');
      }
    } catch (err) {
      console.error('delete ngo error', err);
      toast.error('Failed to delete NGO');
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!form.name || form.name.trim() === '') {
      toast.error('Name is required');
      return;
    }

    try {
      if (editing && editing.id) {
        try {
          const res = await fetch(`/api/ngos?id=${editing.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
          if (!res.ok) throw new Error('Update failed');
          const updated = await res.json();
          setNgos(prev => prev.map(n => (n.id === updated.id ? updated : n)));
          toast.success('NGO updated');
        } catch (err) {
          const local = JSON.parse(localStorage.getItem('mock_ngos') || '[]');
          const idx = local.findIndex((n: any) => n.id === editing.id);
          if (idx !== -1) local[idx] = { ...local[idx], ...form };
          localStorage.setItem('mock_ngos', JSON.stringify(local));
          setNgos(local);
          toast.success('NGO updated locally');
        }
      } else {
        try {
          const res = await fetch('/api/ngos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
          if (!res.ok) throw new Error('Create failed');
          const created = await res.json();
          setNgos(prev => [created, ...prev]);
          toast.success('NGO created');
        } catch (err) {
          const local = JSON.parse(localStorage.getItem('mock_ngos') || '[]');
          const id = (local.length ? Math.max(...local.map((i: any) => i.id)) : 0) + 1;
          const created = { id, ...form };
          local.unshift(created);
          localStorage.setItem('mock_ngos', JSON.stringify(local));
          setNgos(local);
          toast.success('NGO created locally');
        }
      }
      setOpen(false);
    } catch (err) {
      console.error('save ngo error', err);
      toast.error('Failed to save NGO');
    }
  };

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">NGO Dashboard</h1>
          <div className="flex items-center gap-2">
            <Button onClick={fetchNGOs} variant="outline">Refresh</Button>
            <Button onClick={handleOpenCreate} className="btn-hope">Add NGO</Button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
          </div>
        ) : ngos.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No NGOs</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">No NGOs found. Use the Add button to create one.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {ngos.map((ngo: any) => (
              <Card key={ngo.id} className="hover:shadow-md">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{ngo.name}</CardTitle>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleEdit(ngo)}>Edit</Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(ngo)}>Delete</Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-2">{ngo.description}</p>
                  <div className="text-sm space-y-1">
                    <div><strong>City:</strong> {ngo.city || '-'}</div>
                    <div><strong>Phone:</strong> {ngo.phone || '-'}</div>
                    <div><strong>Email:</strong> {ngo.email || '-'}</div>
                    {ngo.services && (
                      <div className="mt-2">
                        <strong className="text-sm">Services:</strong>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {ngo.services.split(',').map((service, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {service.trim()}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {ngo.website && <div><a href={ngo.website} target="_blank" rel="noreferrer" className="text-primary">Website</a></div>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            {/* Hidden trigger - we control open state programmatically */}
            <span />
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editing ? 'Edit NGO' : 'Create NGO'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div>
                <Label>Name</Label>
                <Input value={form.name} onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))} required />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Phone</Label>
                  <Input value={form.phone} onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))} />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input value={form.email} onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))} />
                </div>
              </div>
              <div>
                <Label>City</Label>
                <Input value={form.city} onChange={(e) => setForm(prev => ({ ...prev, city: e.target.value }))} />
              </div>
              <div>
                <Label>Address</Label>
                <Input value={form.address} onChange={(e) => setForm(prev => ({ ...prev, address: e.target.value }))} />
              </div>
              <div>
                <Label>Services (comma separated)</Label>
                <Input value={form.services} onChange={(e) => setForm(prev => ({ ...prev, services: e.target.value }))} />
              </div>
              <div>
                <Label>Website</Label>
                <Input value={form.website} onChange={(e) => setForm(prev => ({ ...prev, website: e.target.value }))} />
              </div>
              <div>
                <Label>Description</Label>
                <Input value={form.description} onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))} />
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" className="btn-hope">{editing ? 'Save' : 'Create'}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default NGODashboard;
