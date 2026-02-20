import { useCallback, useEffect, useMemo, useState } from "react";
import * as Icons from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Toaster } from "@/components/ui/toaster";
import { toast } from "@/components/ui/use-toast";
import AdminShell from "@/components/admin/AdminShell";

// Types aligned to backend model
interface Step {
  lang: 'en' | 'de';
  stepNumber: number;
  title: string;
  description: string;
  icon?: string;
  stepLabel?: string;
}

type Lang = 'en' | 'de';

const authHeaders = () => {
  const token = localStorage.getItem('adminToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

async function listSteps(lang: Lang): Promise<Step[]> {
  const res = await fetch(`/api/admin/how-it-works?lang=${lang}`, { headers: { ...authHeaders() } });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return data.steps || [];
}

async function createStep(lang: Lang, step: Omit<Step, 'lang'>) {
  const res = await fetch(`/api/admin/how-it-works`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ lang, step }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function updateStep(lang: Lang, stepNumber: number, updates: Partial<Step>) {
  const res = await fetch(`/api/admin/how-it-works/${stepNumber}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ lang, updates }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function deleteStep(lang: Lang, stepNumber: number) {
  const res = await fetch(`/api/admin/how-it-works/${stepNumber}?lang=${lang}`, {
    method: 'DELETE',
    headers: { ...authHeaders() },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export default function HowItWorksAdmin() {
  const [lang, setLang] = useState<Lang>('en');
  const [steps, setSteps] = useState<Step[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dialog state
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Step | null>(null);

  // Form state
  const [form, setForm] = useState<Omit<Step, 'lang'>>({ stepNumber: 1, title: '', description: '', icon: 'Search', stepLabel: '' });

  const iconMap = useMemo(() => Icons as unknown as Record<string, ComponentType<SVGProps<SVGSVGElement>>>, []);
  const IconPreview = useMemo(() => (name?: string) => {
    const Fallback = iconMap['Search'];
    const Comp = (name && iconMap[name]) || Fallback;
    return <Comp className="w-5 h-5" />;
  }, [iconMap]);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await listSteps(lang);
      setSteps(data);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to load';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => { void load(); }, [load]);

  const onOpenNew = () => {
    setEditing(null);
    setForm({ stepNumber: Math.max(1, (steps.at(-1)?.stepNumber || steps.length) + 1), title: '', description: '', icon: 'Search', stepLabel: '' });
    setOpen(true);
  };

  const onOpenEdit = (s: Step) => {
    setEditing(s);
    setForm({ stepNumber: s.stepNumber, title: s.title, description: s.description, icon: s.icon || 'Search', stepLabel: s.stepLabel || '' });
    setOpen(true);
  };

  const onSubmit = async () => {
    try {
      if (!form.title.trim() || !form.description.trim()) {
        toast({ title: 'Missing fields', description: 'Title and description are required', variant: 'destructive' });
        return;
      }
      if (editing) {
        await updateStep(lang, editing.stepNumber, form);
        toast({ title: 'Updated', description: `Step ${editing.stepNumber} updated` });
      } else {
        await createStep(lang, form);
        toast({ title: 'Created', description: `Step ${form.stepNumber} created` });
      }
      setOpen(false);
      await load();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Request failed';
      toast({ title: 'Error', description: msg, variant: 'destructive' });
    }
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= steps.length) return;
    const a = steps[idx];
    const b = steps[targetIdx];
    // swap step numbers
    try {
      await updateStep(lang, a.stepNumber, { stepNumber: b.stepNumber });
      await updateStep(lang, b.stepNumber, { stepNumber: a.stepNumber });
      await load();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Could not reorder';
      toast({ title: 'Reorder failed', description: msg, variant: 'destructive' });
    }
  };

  const remove = async (s: Step) => {
    if (!confirm(`Delete step ${s.stepNumber}?`)) return;
    try {
      await deleteStep(lang, s.stepNumber);
      toast({ title: 'Deleted', description: `Step ${s.stepNumber} removed` });
      await load();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Request failed';
      toast({ title: 'Delete failed', description: msg, variant: 'destructive' });
    }
  };

  return (
    <AdminShell>
      <Toaster />
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <h1 className="text-3xl font-bold text-primary">How It Works – Admin</h1>
        <div className="flex gap-2 items-center">
          <Select value={lang} onValueChange={(v) => setLang(v as Lang)}>
            <SelectTrigger className="w-28"><SelectValue placeholder="Language" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="de">Deutsch</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={onOpenNew}>New Step</Button>
        </div>
      </div>

      {loading && <div className="text-muted-foreground">Loading...</div>}
      {error && <div className="text-red-500">{error}</div>}

      {!loading && !error && (
        <div className="space-y-3">
          {steps.length === 0 && (
            <div className="text-muted-foreground">No steps yet. Click "New Step" to add one.</div>
          )}
          {steps.map((s, idx) => (
            <div key={s.stepNumber} className="rounded-xl border bg-card p-4 flex items-start gap-4 shadow-elegant transition-colors hover:bg-hover">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-secondary text-foreground">
                {IconPreview(s.icon)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-semibold">{s.stepLabel || `Step ${s.stepNumber}`}</div>
                  <div className="text-sm text-muted-foreground">#{s.stepNumber} • {s.lang.toUpperCase()}</div>
                </div>
                <div className="mt-1 font-bold text-lg truncate">{s.title}</div>
                <div className="mt-1 text-sm text-muted-foreground line-clamp-2">{s.description}</div>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => move(idx, -1)} disabled={idx === 0}>Move Up</Button>
                  <Button size="sm" variant="secondary" onClick={() => move(idx, +1)} disabled={idx === steps.length - 1}>Move Down</Button>
                  <Button size="sm" onClick={() => onOpenEdit(s)}>Edit</Button>
                  <Button size="sm" variant="destructive" onClick={() => remove(s)}>Delete</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? `Edit Step #${editing.stepNumber}` : 'New Step'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm">Step number</label>
                <Input type="number" value={form.stepNumber} onChange={(e) => setForm({ ...form, stepNumber: Number(e.target.value) })} />
              </div>
              <div>
                <label className="text-sm">Step label</label>
                <Input value={form.stepLabel || ''} onChange={(e) => setForm({ ...form, stepLabel: e.target.value })} placeholder="e.g., Step 1" />
              </div>
            </div>
            <div>
              <label className="text-sm">Title</label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="text-sm">Description</label>
              <Textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <label className="text-sm">Icon (Lucide name)</label>
              <div className="flex items-center gap-2">
                <Input value={form.icon || ''} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="Search, Target, Zap, ..." />
                <div className="p-2 rounded border bg-muted">{IconPreview(form.icon)}</div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-2">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={onSubmit}>{editing ? 'Save Changes' : 'Create Step'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AdminShell>
  );
}
