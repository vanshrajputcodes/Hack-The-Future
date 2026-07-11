import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Users, Wallet, Clock, CheckCircle, XCircle, Search, RefreshCw,
  LogOut, CreditCard, Shield, AlertTriangle, Eye, EyeOff,
  Crown, Package, Plus, Trash2, MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import htfLogo from "@/assets/htf-logo.png";

const ADMIN_CREDENTIALS = { username: "vanshadmin", password: "@Vansh407" };
const ADMIN_STORAGE_KEY = "htf-admin-secret";
const FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-ops`;

async function adminCall(secret: string, action: string, extra: Record<string, any> = {}) {
  const res = await fetch(FN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-secret": secret,
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
    body: JSON.stringify({ action, ...extra }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

interface Profile {
  id: string; user_id: string; email: string;
  display_name: string | null; avatar_url: string | null;
  balance: number | string; total_score: number; problems_solved: number;
  created_at: string; is_premium?: boolean; premium_until?: string | null;
}
interface PurchaseRequest {
  id: string; user_id: string | null; plan_name: string; amount: number;
  full_name: string; whatsapp: string; email: string | null; note: string | null;
  status: string; admin_notes: string | null; created_at: string;
}
interface Plan {
  id: string; slug: string; name: string; description: string | null;
  price_inr: number; billing_cycle: string; features: string[];
  is_active: boolean; is_featured: boolean; sort_order: number;
}

export default function Admin() {
  const [adminSecret, setAdminSecret] = useState<string>(() => localStorage.getItem(ADMIN_STORAGE_KEY) || "");
  const isAuthenticated = !!adminSecret;
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [users, setUsers] = useState<Profile[]>([]);
  const [requests, setRequests] = useState<PurchaseRequest[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [accountBalance] = useState(313879);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<PurchaseRequest | null>(null);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [balanceChange, setBalanceChange] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  const [grantDays, setGrantDays] = useState("30");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      localStorage.setItem(ADMIN_STORAGE_KEY, ADMIN_CREDENTIALS.password);
      setAdminSecret(ADMIN_CREDENTIALS.password);
      setLoginError("");
    } else setLoginError("Invalid credentials");
  };

  const fetchData = useCallback(async () => {
    if (!adminSecret) return;
    setLoading(true);
    try {
      const [u, r, p] = await Promise.all([
        adminCall(adminSecret, "list_users"),
        adminCall(adminSecret, "list_purchase_requests"),
        adminCall(adminSecret, "list_plans"),
      ]);
      setUsers(u.users || []);
      setRequests(r.requests || []);
      setPlans((p.plans || []).map((x: any) => ({ ...x, features: Array.isArray(x.features) ? x.features : [] })));
    } catch (e: any) { toast.error(e.message || "Failed to load"); }
    finally { setLoading(false); }
  }, [adminSecret]);

  useEffect(() => { if (adminSecret) fetchData(); }, [adminSecret, fetchData]);

  const handleUpdateBalance = async () => {
    if (!selectedUser) return;
    const change = parseFloat(balanceChange);
    if (isNaN(change)) { toast.error("Enter a valid amount"); return; }
    try {
      await adminCall(adminSecret, "adjust_balance", { user_id: selectedUser.user_id, delta: change });
      toast.success("Balance updated");
      setSelectedUser(null); setBalanceChange(""); fetchData();
    } catch (e: any) { toast.error(e.message); }
  };

  const handleTogglePremium = async (u: Profile, on: boolean) => {
    try {
      await adminCall(adminSecret, "set_user_premium", { user_id: u.user_id, is_premium: on, days: on ? 30 : undefined });
      toast.success(on ? "Premium granted (30 days)" : "Premium revoked");
      fetchData();
    } catch (e: any) { toast.error(e.message); }
  };

  const handleProcessRequest = async (status: "approved" | "rejected") => {
    if (!selectedRequest) return;
    try {
      await adminCall(adminSecret, "update_purchase_request", {
        id: selectedRequest.id, status, admin_notes: adminNotes || null,
        grant_premium_days: status === "approved" ? parseInt(grantDays || "30", 10) : undefined,
      });
      toast.success(`Request ${status}`);
      setSelectedRequest(null); setAdminNotes(""); fetchData();
    } catch (e: any) { toast.error(e.message); }
  };

  const savePlan = async () => {
    if (!editingPlan) return;
    try {
      const featuresArray = Array.isArray(editingPlan.features)
        ? editingPlan.features.map((s: any) => String(s).trim()).filter(Boolean)
        : String(editingPlan.features).split("\n").map(s => s.trim()).filter(Boolean);
      const plan: any = { ...editingPlan, price_inr: Number(editingPlan.price_inr), sort_order: Number(editingPlan.sort_order), features: featuresArray };
      if (!plan.id) delete plan.id;
      await adminCall(adminSecret, "upsert_plan", { plan });
      toast.success("Plan saved");
      setEditingPlan(null); fetchData();
    } catch (e: any) { toast.error(e.message); }
  };

  const deletePlan = async (id: string) => {
    if (!confirm("Delete this plan?")) return;
    try { await adminCall(adminSecret, "delete_plan", { id }); toast.success("Plan deleted"); fetchData(); }
    catch (e: any) { toast.error(e.message); }
  };

  const logout = () => { localStorage.removeItem(ADMIN_STORAGE_KEY); setAdminSecret(""); };

  const filteredUsers = users.filter(u =>
    (u.display_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (u.email || "").toLowerCase().includes(searchQuery.toLowerCase())
  );
  const pendingRequests = requests.filter(w => w.status === "pending");

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
          <Card className="bg-card/80 backdrop-blur-xl border-border/50">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="p-3 rounded-xl bg-primary/20"><Shield className="w-8 h-8 text-primary" /></div>
              </div>
              <CardTitle>Admin Login</CardTitle>
              <CardDescription>Enter admin credentials</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input id="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input id="password" type={showPassword ? "text" : "password"} value={password}
                      onChange={(e) => setPassword(e.target.value)} required />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                {loginError && (
                  <div className="flex items-center gap-2 text-red-500 text-sm">
                    <AlertTriangle className="w-4 h-4" />{loginError}
                  </div>
                )}
                <Button type="submit" className="w-full">Login</Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border/50 bg-card/80 backdrop-blur-xl">
        <div className="flex items-center justify-between px-4 lg:px-6 py-3">
          <div className="flex items-center gap-4">
            <img src={htfLogo} alt="HTF" className="h-8" />
            <div>
              <h1 className="font-bold text-foreground">Admin Panel</h1>
              <p className="text-xs text-muted-foreground">Hack The Future Management</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
              <RefreshCw className={cn("w-4 h-4 mr-2", loading && "animate-spin")} />Refresh
            </Button>
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="w-4 h-4 mr-2" />Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="p-4 lg:p-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/5 border-green-500/20">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Account Balance</p>
                <p className="text-xl md:text-2xl font-bold text-green-500">₹{accountBalance.toLocaleString()}</p>
              </div>
              <Wallet className="w-6 h-6 text-green-500" />
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/5 border-blue-500/20">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Users</p>
                <p className="text-xl md:text-2xl font-bold text-blue-500">{users.length}</p>
              </div>
              <Users className="w-6 h-6 text-blue-500" />
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/5 border-yellow-500/20">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pending Requests</p>
                <p className="text-xl md:text-2xl font-bold text-yellow-500">{pendingRequests.length}</p>
              </div>
              <Clock className="w-6 h-6 text-yellow-500" />
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/5 border-purple-500/20">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Premium Users</p>
                <p className="text-xl md:text-2xl font-bold text-purple-500">{users.filter(u => u.is_premium).length}</p>
              </div>
              <Crown className="w-6 h-6 text-purple-500" />
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="requests" className="space-y-4">
          <TabsList className="bg-card/50 flex-wrap h-auto">
            <TabsTrigger value="requests" className="gap-2">
              <CreditCard className="w-4 h-4" />Requests
              {pendingRequests.length > 0 && (
                <Badge className="ml-1 bg-yellow-500/20 text-yellow-500">{pendingRequests.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-2"><Users className="w-4 h-4" />Users</TabsTrigger>
            <TabsTrigger value="plans" className="gap-2"><Package className="w-4 h-4" />Plans</TabsTrigger>
          </TabsList>

          <TabsContent value="requests">
            <Card>
              <CardHeader>
                <CardTitle>Plan Purchase Requests</CardTitle>
                <CardDescription>WhatsApp customers to collect payment, then approve to grant premium.</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px]">
                  <div className="min-w-[720px]">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>WhatsApp</TableHead>
                          <TableHead>Plan</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {requests.map((r) => (
                          <TableRow key={r.id}>
                            <TableCell>
                              <p className="font-medium text-sm">{r.full_name}</p>
                              <p className="text-xs text-muted-foreground">{r.email}</p>
                            </TableCell>
                            <TableCell>
                              <a href={`https://wa.me/${r.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener"
                                className="text-primary flex items-center gap-1 text-sm font-mono">
                                <MessageCircle className="w-3.5 h-3.5" />{r.whatsapp}
                              </a>
                            </TableCell>
                            <TableCell>{r.plan_name}</TableCell>
                            <TableCell className="font-bold">₹{Number(r.amount).toLocaleString()}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className={cn(
                                r.status === "pending" && "bg-yellow-500/10 text-yellow-500 border-yellow-500/30",
                                r.status === "approved" && "bg-green-500/10 text-green-500 border-green-500/30",
                                r.status === "rejected" && "bg-red-500/10 text-red-500 border-red-500/30"
                              )}>{r.status}</Badge>
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {new Date(r.created_at).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-right">
                              {r.status === "pending" && (
                                <Button variant="outline" size="sm" onClick={() => setSelectedRequest(r)}>Process</Button>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                        {requests.length === 0 && (
                          <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                            No purchase requests yet
                          </TableCell></TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <CardTitle>User Management</CardTitle>
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Search users..." value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px]">
                  <div className="min-w-[720px]">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>User</TableHead>
                          <TableHead>Balance</TableHead>
                          <TableHead>Solved</TableHead>
                          <TableHead>Premium</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredUsers.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar className="h-8 w-8">
                                  <AvatarImage src={user.avatar_url || undefined} />
                                  <AvatarFallback className="bg-primary/20 text-primary text-xs">
                                    {(user.display_name || user.email || "U").charAt(0).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-medium text-sm">{user.display_name || "—"}</p>
                                  <p className="text-xs text-muted-foreground">{user.email}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/30">
                                ₹{Number(user.balance).toFixed(2)}
                              </Badge>
                            </TableCell>
                            <TableCell>{user.problems_solved}</TableCell>
                            <TableCell>
                              <Switch checked={!!user.is_premium}
                                onCheckedChange={(v) => handleTogglePremium(user, v)} />
                              {user.premium_until && (
                                <p className="text-[10px] text-muted-foreground mt-1">
                                  till {new Date(user.premium_until).toLocaleDateString()}
                                </p>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="outline" size="sm" onClick={() => setSelectedUser(user)}>Balance</Button>
                            </TableCell>
                          </TableRow>
                        ))}
                        {filteredUsers.length === 0 && (
                          <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                            No users yet
                          </TableCell></TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="plans">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <CardTitle>Pricing Plans</CardTitle>
                    <CardDescription>Edit prices, features, and offers. Changes go live instantly.</CardDescription>
                  </div>
                  <Button onClick={() => setEditingPlan({
                    id: "", slug: "", name: "", description: "", price_inr: 0,
                    billing_cycle: "month", features: [], is_active: true, is_featured: false,
                    sort_order: plans.length + 1,
                  })}>
                    <Plus className="w-4 h-4 mr-2" />New Plan
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {plans.map((p) => (
                    <Card key={p.id} className={cn("bg-card/60", p.is_featured && "border-primary/40")}>
                      <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold">{p.name}</h3>
                            {p.is_featured && <Badge className="bg-primary/20 text-primary text-[10px]">Featured</Badge>}
                            {!p.is_active && <Badge variant="outline" className="text-[10px]">Inactive</Badge>}
                          </div>
                          <p className="text-xs text-muted-foreground">{p.description}</p>
                          <p className="text-sm mt-1">
                            <span className="font-bold text-lg">₹{Number(p.price_inr).toLocaleString()}</span>
                            <span className="text-muted-foreground">/{p.billing_cycle}</span>
                            <span className="text-muted-foreground ml-3">· {p.features.length} features</span>
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => setEditingPlan(p)}>Edit</Button>
                          <Button size="sm" variant="outline" onClick={() => deletePlan(p.id)}>
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manage Balance</DialogTitle>
            <DialogDescription>
              {selectedUser?.display_name || selectedUser?.email} — Current: ₹{Number(selectedUser?.balance ?? 0).toFixed(2)}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label>Amount (positive to add, negative to remove)</Label>
            <Input type="number" value={balanceChange} onChange={(e) => setBalanceChange(e.target.value)} placeholder="e.g. 100 or -50" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedUser(null)}>Cancel</Button>
            <Button onClick={handleUpdateBalance}>Update Balance</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Process Purchase Request</DialogTitle>
            <DialogDescription>
              {selectedRequest?.full_name} · ₹{selectedRequest?.amount} · {selectedRequest?.plan_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {selectedRequest?.note && (
              <div className="text-sm bg-secondary/40 rounded p-2 border border-border/40">
                <strong>User note:</strong> {selectedRequest.note}
              </div>
            )}
            <div className="space-y-1">
              <Label>Grant premium for (days)</Label>
              <Input type="number" value={grantDays} onChange={(e) => setGrantDays(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Admin Notes</Label>
              <Textarea value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} />
            </div>
          </div>
          <DialogFooter className="gap-2 flex-col sm:flex-row">
            <Button variant="outline" onClick={() => setSelectedRequest(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => handleProcessRequest("rejected")}>
              <XCircle className="w-4 h-4 mr-2" />Reject
            </Button>
            <Button className="bg-green-500 hover:bg-green-600" onClick={() => handleProcessRequest("approved")}>
              <CheckCircle className="w-4 h-4 mr-2" />Approve & Grant
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingPlan} onOpenChange={() => setEditingPlan(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPlan?.id ? "Edit Plan" : "New Plan"}</DialogTitle>
          </DialogHeader>
          {editingPlan && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Slug</Label>
                  <Input value={editingPlan.slug} onChange={(e) => setEditingPlan({ ...editingPlan, slug: e.target.value })} /></div>
                <div><Label>Name</Label>
                  <Input value={editingPlan.name} onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })} /></div>
              </div>
              <div><Label>Description</Label>
                <Textarea rows={2} value={editingPlan.description || ""}
                  onChange={(e) => setEditingPlan({ ...editingPlan, description: e.target.value })} /></div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label>Price ₹</Label>
                  <Input type="number" value={editingPlan.price_inr}
                    onChange={(e) => setEditingPlan({ ...editingPlan, price_inr: Number(e.target.value) })} /></div>
                <div><Label>Cycle</Label>
                  <Input value={editingPlan.billing_cycle}
                    onChange={(e) => setEditingPlan({ ...editingPlan, billing_cycle: e.target.value })} /></div>
                <div><Label>Sort</Label>
                  <Input type="number" value={editingPlan.sort_order}
                    onChange={(e) => setEditingPlan({ ...editingPlan, sort_order: Number(e.target.value) })} /></div>
              </div>
              <div><Label>Features (one per line)</Label>
                <Textarea rows={5} value={(editingPlan.features || []).join("\n")}
                  onChange={(e) => setEditingPlan({ ...editingPlan, features: e.target.value.split("\n") as any })} /></div>
              <div className="flex gap-6">
                <label className="flex items-center gap-2 text-sm">
                  <Switch checked={editingPlan.is_active}
                    onCheckedChange={(v) => setEditingPlan({ ...editingPlan, is_active: v })} />Active</label>
                <label className="flex items-center gap-2 text-sm">
                  <Switch checked={editingPlan.is_featured}
                    onCheckedChange={(v) => setEditingPlan({ ...editingPlan, is_featured: v })} />Featured</label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingPlan(null)}>Cancel</Button>
            <Button onClick={savePlan}>Save Plan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}