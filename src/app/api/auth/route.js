import { Dbconnect } from "../../../lib/db.js";
import User from "../../../lib/models/User.js";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    await Dbconnect();
    const body = await req.json();
    const { action, email, password, businessName, address, preferences } = body;

    // --- SIGNUP LOGIC (Used in Onboarding Step 3) ---
    if (action === "signup") {
      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return NextResponse.json({ success: false, message: "User already exists" }, { status: 400 });
      }

      // Create new Admin User
      const newUser = await User.create({
        email,
        password, // In a production app, use bcrypt to hash this
        businessName,
        address,
        preferences
      });

      return NextResponse.json({ success: true, message: "Workspace Created!" });
    }

    // --- LOGIN LOGIC (Used in Admin Login Page) ---
    if (action === "login") {
      const user = await User.findOne({ email, password });
      
      if (!user) {
        return NextResponse.json({ success: false, message: "Invalid email or password" }, { status: 401 });
      }

      // Return user data (excluding password for safety)
      const { password: _, ...userWithoutPassword } = user._doc;
      return NextResponse.json({ success: true, user: userWithoutPassword });
    }

    return NextResponse.json({ success: false, message: "Invalid Action" }, { status: 400 });

  } catch (error) {
    console.error("Auth Error:", error);
    return NextResponse.json({ success: false, message: "Server Error" }, { status: 500 });
  }
}