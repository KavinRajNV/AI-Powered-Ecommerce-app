/**
 * Email Template Engine
 * Theme: Dark (#0f172a) with Pink Accents (#ec4899)
 */

export const generateTemplate = (title, message, buttonText = "", buttonLink = "") => {
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <style>
            body { margin: 0; padding: 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #0f172a; color: #ffffff; }
            .container { max-width: 600px; margin: 40px auto; background-color: #1e293b; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3); }
            .header { background: linear-gradient(135deg, #ec4899 0%, #be185d 100%); padding: 40px 20px; text-align: center; }
            .content { padding: 40px; text-align: left; line-height: 1.6; }
            .title { font-size: 24px; font-weight: bold; margin-bottom: 20px; color: #ffffff; }
            .message { font-size: 16px; color: #cbd5e1; margin-bottom: 30px; }
            .footer { padding: 20px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #334155; }
            .button-container { text-align: center; margin-top: 30px; }
            .button { 
                background-color: #ec4899; 
                color: #ffffff !important; 
                padding: 14px 30px; 
                text-decoration: none; 
                border-radius: 99px; 
                font-weight: bold; 
                display: inline-block;
                transition: transform 0.2s ease;
            }
            .logo { font-size: 32px; font-weight: 900; letter-spacing: -1px; }
            .accent { color: #ec4899; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="logo">FOREVER<span style="color: #fff; opacity: 0.8;">.</span></div>
            </div>
            <div class="content">
                <h1 class="title">${title}</h1>
                <div class="message">${message}</div>
                ${buttonText && buttonLink ? `
                    <div class="button-container">
                        <a href="${buttonLink}" class="button">${buttonText}</a>
                    </div>
                ` : ''}
            </div>
            <div class="footer">
                &copy; 2026 Forever Fashion Store. All rights reserved.<br>
                This is an AI-generated notification.
            </div>
        </div>
    </body>
    </html>
    `;
};
