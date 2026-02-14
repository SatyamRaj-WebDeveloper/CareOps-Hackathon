import mongoose from 'mongoose';

const InventorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  sku: { type: String, required: true }, // Stock Keeping Unit ID
  stock: { type: Number, default: 0 },
  threshold: { type: Number, default: 10 }, // Alert if stock drops below this
  category: { type: String, default: 'General' },
});

export default mongoose.models.Inventory || mongoose.model('Inventory', InventorySchema);