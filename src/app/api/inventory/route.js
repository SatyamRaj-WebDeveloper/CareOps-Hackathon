import {Dbconnect} from '../../../../src/lib/db.js';
import Inventory from '@/lib/models/Inventory.js';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    await Dbconnect();
    const items = await Inventory.find({});
    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    console.error("❌ INVENTORY API ERROR:", error); // This prints to your VS Code terminal
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
export async function POST(request) {
  await Dbconnect();
  const body = await request.json();
  const item = await Inventory.create(body);
  return NextResponse.json({ success: true, data: item });
}

// PUT is used to update stock count
export async function PUT(request) {
  await Dbconnect();
  const { id, action } = await request.json(); // action = 'increase' or 'decrease'
  
  const item = await Inventory.findById(id);
  if (!item) return NextResponse.json({ success: false }, { status: 404 });

  if (action === 'increase') item.stock += 1;
  if (action === 'decrease' && item.stock > 0) item.stock -= 1;
  
  await item.save();
  return NextResponse.json({ success: true, data: item });
}

// Add this alongside your GET, POST, and PUT handlers
export async function DELETE(req) {
  try {
    await Dbconnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return Response.json({ success: false, message: "ID required" }, { status: 400 });
    }

    await Inventory.findByIdAndDelete(id);
    return Response.json({ success: true, message: "Item deleted" });
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}