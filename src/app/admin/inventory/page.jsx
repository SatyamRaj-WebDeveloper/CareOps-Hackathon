"use client";
import { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus, AlertTriangle, Package, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function InventoryPage() {
  const [items, setItems] = useState([]);
  const [newItemName, setNewItemName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInventory();
  }, []);

  async function fetchInventory() {
    try {
      setLoading(true);
      const res = await fetch('/api/inventory');
      const data = await res.json();
      const result = Array.isArray(data) ? data : (data.data || []);
      setItems(result);
    } catch (error) {
      toast.error("Database connection blocked. Using cached data.");
    } finally {
      setLoading(false);
    }
  }

  // Refined Update Logic: Prevents notification spam
  async function updateStock(id, action) {
    let alertTriggered = false;
    let itemName = "";

    // 1. OPTIMISTIC UPDATE: Update UI immediately
    setItems(prevItems => prevItems.map(item => {
      if (item._id === id) {
        const newStock = action === 'increase' ? item.stock + 1 : Math.max(0, item.stock - 1);
        
        // Only trigger alert if we drop EXACTLY onto the threshold from above
        if (action === 'decrease' && newStock === item.threshold && item.stock > item.threshold) {
          alertTriggered = true;
          itemName = item.name;
        }
        
        return { ...item, stock: newStock };
      }
      return item;
    }));

    // 2. SMART NOTIFICATION: Only fires once per threshold event
    if (alertTriggered) {
      toast.error(`Low Stock Alert: ${itemName}`, {
        description: `This resource has reached its critical threshold. Please plan for restocking.`,
        duration: 4000,
      });
    }

    try {
      const res = await fetch('/api/inventory', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action }),
      });
      
      if (!res.ok) throw new Error("Server sync failed");
    } catch (error) {
      toast.error("Network sync failed. Reverting changes...");
      fetchInventory(); // Rollback to server state on error
    }
  }

  async function addItem() {
    if (!newItemName) return;
    try {
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newItemName,
          sku: "SKU-" + Math.floor(1000 + Math.random() * 9000),
          stock: 0,
          threshold: 10
        }),
      });

      if (res.ok) {
        setNewItemName("");
        fetchInventory();
        toast.success("Item Added Successfully");
      }
    } catch (error) {
      toast.error("Action failed");
    }
  }

  async function deleteItem(id) {
    if (!confirm("Are you sure you want to remove this item? This action cannot be undone.")) return;

    setItems(prev => prev.filter(item => item._id !== id));

    try {
      const res = await fetch(`/api/inventory?id=${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error("Failed to delete");
      toast.success("Item removed from inventory");
    } catch (error) {
      toast.error("Could not delete item. Syncing...");
      fetchInventory();
    }
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <Package className="w-8 h-8 text-indigo-600" /> Resource Inventory
          </h1>
          <p className="text-slate-500 mt-1 text-sm md:text-base">Monitor and manage critical business supplies.</p>
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          <Input
            placeholder="Add new resource..."
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            className="bg-white rounded-xl"
          />
          <Button onClick={addItem} className="bg-indigo-600 hover:bg-indigo-700 rounded-xl px-6">
            <Plus className="w-4 h-4 mr-1" /> Add
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Unique Items</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{items.length}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Low Stock Items</p>
          <p className="text-3xl font-bold text-red-600 mt-1">
            {items.filter(i => i.stock <= i.threshold).length}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow>
              <TableHead className="font-bold text-slate-700 h-14">Resource Name</TableHead>
              <TableHead className="font-bold text-slate-700">SKU</TableHead>
              <TableHead className="font-bold text-slate-700">Status</TableHead>
              <TableHead className="font-bold text-slate-700 text-center">Stock Count</TableHead>
              <TableHead className="text-right font-bold text-slate-700 pr-8">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-48 text-center">
                  <Loader2 className="w-10 h-10 animate-spin mx-auto text-indigo-600 opacity-20" />
                </TableCell>
              </TableRow>
            ) : items.map((item) => (
              <TableRow key={item._id} className="hover:bg-slate-50/30 transition-colors">
                <TableCell className="font-bold text-slate-900 py-4">{item.name}</TableCell>
                <TableCell className="font-mono text-[10px] text-slate-400 uppercase tracking-widest">{item.sku}</TableCell>
                <TableCell>
                  {item.stock <= item.threshold ? (
                    <Badge className="bg-red-50 text-red-700 border-red-100 flex w-fit items-center gap-1.5 shadow-none px-3 py-1 font-bold text-[10px] uppercase">
                      <AlertTriangle className="w-3 h-3" /> Low Stock
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-100 shadow-none px-3 py-1 font-bold text-[10px] uppercase">
                      Healthy
                    </Badge>
                  )}
                </TableCell>

                <TableCell className="font-black text-center text-xl text-slate-800">{item.stock}</TableCell>
                <TableCell className="text-right pr-4">
                  <div className="flex justify-end gap-1">
                    <Button size="icon" variant="ghost" className="h-10 w-10 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl" onClick={() => updateStock(item._id, 'decrease')}>
                      <Minus className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-10 w-10 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl" onClick={() => updateStock(item._id, 'increase')}>
                      <Plus className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-10 w-10 text-slate-300 hover:text-red-600 hover:bg-red-50 transition-all rounded-xl"
                      onClick={() => deleteItem(item._id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}