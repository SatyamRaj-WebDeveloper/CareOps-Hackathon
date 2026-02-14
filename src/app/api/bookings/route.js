import { Dbconnect } from "@/lib/db";
import Booking from "../../../lib/models/Booking.js"; 
import { NextResponse } from "next/server";
import { sendStatusEmail } from "../../../lib/mailer.js";

export async function POST(req) {
  try {
    await Dbconnect();
    const body = await req.json();
    const { customerName, email, serviceType, date } = body;

    // 1. Save to Database
    const newBooking = await Booking.create({
      customerName,
      email,
      serviceType,
      date,
      status: "Pending" // Businessman must process this
    });

    // 2. TRIGGER THE EMAIL FUNCTION
    // This sends the "Received" case we just added to your mailer
    await sendStatusEmail(email, customerName, "Received");

    return Response.json({ success: true, data: newBooking });
  } catch (error) {
    console.error("Mail/DB Error:", error);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    await Dbconnect();
    // Fetch all for the Admin Dashboard and Staff Inbox
    const bookings = await Booking.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: bookings });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Fetch Failed" }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await Dbconnect();
    const { id, status } = await req.json();

    // Revert to simple status update
    const booking = await Booking.findByIdAndUpdate(
      id, 
      { status }, 
      { new: true }
    );

    if (!booking) {
      return NextResponse.json({ success: false, message: "Booking not found" }, { status: 404 });
    }

    // Trigger the email based on the simple status check
    if (status === "Confirmed") {
      await sendStatusEmail(booking.email, booking.customerName, "Confirmed");
    }

    return NextResponse.json({ success: true, data: booking });
  } catch (error) {
    console.error("Update/Email Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  await Dbconnect();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  
  const booking = await Booking.findById(id);
  
  // Send Cancellation Email before deleting
  if (booking) {
    await sendStatusEmail(booking.email, booking.customerName, "Cancelled");
    await Booking.findByIdAndDelete(id);
  }
  
  return NextResponse.json({ success: true });
}