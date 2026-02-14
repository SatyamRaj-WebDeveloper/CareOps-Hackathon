import { sendStatusEmail } from "@/lib/mailer"; // Use your existing utility

export async function POST(req) {
  const { email, name, message } = await req.json();
  
  // We can pass the custom message to our mailer utility
  await sendStatusEmail(email, name, "Custom", message); 
  
  return Response.json({ success: true });
}

