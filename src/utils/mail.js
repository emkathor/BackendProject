import Mailgen from "mailgen";
import nodemailer from "nodemailer";


const sendEmail = async (options) => {
    const mailGenerator = new Mailgen({
        theme: "default",
        product: {
            name: "Taskmanager",
            link: "https://klewers.com",
        },
    })
    const emailTextual = mailGenerator.generatePlaintext(options.mailgenContent)

    const emailHTML = mailGenerator.generate(options.mailgenContent)

    const transporter = nodemailer.createTransport({
        host: process.env.MAILTRAP_SMTP_HOST,
        port: process.env.MAILTRAP_SMTP_PORT,
        auth: {
            user: process.env.MAILTRAP_SMTP_USER,
            pass: process.env.MAILTRAP_SMTP_PASS,
        },
    })

    const mail = {
        from: "mail.taskmanager@example.com",
        to: options.email,
        subject: options.subject,
        text: emailTextual,
        html: emailHTML,
    }

    try {
        await transporter.sendMail(mail)
    } 
    catch (error) {
        console.error("Email service failed silently. Make sure that you have provided your Mailtrap credentials in the .env file")
        console.error("Error: ", error)
    }
}



const emailVerificationMailgenContent = (username, verificationUrl) => {

    return {
        body: {

            name: username,
            intro: "Welcome to our App! We are exited to have you onboard",
            action: {
                instructions: "To verify your email, please click on the button below.",
                button: {
                    color: "#22BC66",
                    text: "Verify your Email",
                    link: verificationUrl
                },
            },
            outro: "Need help, or have questions? Just reply to this email, we love to help!"
        }
    };
};

const forgotPasswordMailgenContent = (username, passwordREsetUrl) => {
    
    return {
        body: {
        name: username,
        intro: "We got a request to reset your password",
        action: {
            instructions: "Click on the button below to reset your password",
            button: {
                color: "#ffff03",
                text: "Reset your Password",
                link: passwordREsetUrl,
            },
        },
        outro: "Need help, or have questions? Just reply to this email, we love to help!"
    }
 };
};
export {sendEmail, emailVerificationMailgenContent, forgotPasswordMailgenContent};