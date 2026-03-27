
export const sendWelcomeEmail = async (email: string, factoryName: string, trialEndDate: Date) => {
    // In a production environment, this would utilize a backend endpoint (e.g., Firebase Cloud Functions)
    // or a third-party service like EmailJS/SendGrid to send the actual email.
    // Here we simulate the email dispatch for the frontend demonstration.

    const formattedDate = trialEndDate.toLocaleDateString('bn-BD');

    const emailContent = {
        to: email,
        subject: "Welcome to Digital Khata - Your 7-Day Trial Starts Now!",
        body: `
            Welcome, ${factoryName}!

            Thank you for registering with Digital Khata. Your account has been created successfully.

            🕒 Trial Status: Active
            📅 Valid Until: ${formattedDate}

            🚀 Key Features Unlocked:
            - Unlimited Cash Memos
            - Employee Work Tracking
            - Daily Income/Expense Management
            - PDF Reports Generation
            - Cloud Backup & Security

            Please verify your email to log in and start managing your factory digitally.

            Best regards,
            Digital Khata Team
        `
    };

    console.group("📧 SENDING WELCOME EMAIL (SIMULATION)");
    console.log(`To: ${emailContent.to}`);
    console.log(`Subject: ${emailContent.subject}`);
    console.log("Body:", emailContent.body);
    console.groupEnd();

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    return true;
};
