import { toast } from "sonner";

export const triggerAutomation = (event, data) => {
  console.log(`🤖 Automation Triggered: ${event}`, data);
  
  switch(event) {
    case 'NEW_CONTACT':

      toast.info(`Auto-Email sent to ${data.email}: "Welcome to our service!"`);
      break;
    case 'BOOKING_CREATED':

      toast.success(`SMS Reminder scheduled for ${data.customerName}`);
      break;
    case 'LOW_STOCK':

      toast.error(`CRITICAL: ${data.itemName} is running low!`, {
        description: "Dashboard alert generated.",
      });
      break;
    default:
      break;
  }
};