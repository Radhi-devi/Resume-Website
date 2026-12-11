# Radhi Devi A — Single-Page Resume Portfolio Website

A single-page editorial resume and portfolio website built with **HTML5**, **CSS3**, **JavaScript**, **Bootstrap 5**, **Bootstrap Icons**, and **EmailJS**.

## Project Structure

```text
radhi-devi-resume/
├── index.html                      # Single-page semantic HTML5 portfolio
├── style.css                       # Editorial warm-ivory, charcoal & brick-red styling
├── script.js                       # Navigation, ScrollSpy, animations, EmailJS contact form
├── assets/
│   ├── profile-photo.svg           # Portrait frame (replace with your photo in VS Code)
│   └── Radhi_Devi_A_Resume.pdf     # Resume PDF linked to Download Resume buttons
└── README.md
```

## EmailJS Setup (For Direct Gmail Delivery)

1. Sign up or log in at [https://www.emailjs.com/](https://www.emailjs.com/).
2. Connect your Gmail account (`radhidevi794@gmail.com`) under **Email Services** and copy the **Service ID**.
3. Create an email template under **Email Templates** using variables `{{from_name}}`, `{{from_email}}`, `{{subject}}`, `{{message}}`, and `{{reply_to}}`, set the recipient to `radhidevi794@gmail.com`, and copy the **Template ID**.
4. Copy your **Public Key** from **Account → General**.
5. Open `script.js` and update `EMAILJS_CONFIG`:
   ```javascript
   var EMAILJS_CONFIG = {
     PUBLIC_KEY: 'your_public_key',
     SERVICE_ID: 'your_service_id',
     TEMPLATE_ID: 'your_template_id',
     RECIPIENT_EMAIL: 'radhidevi794@gmail.com'
   };
   ```

## Resume PDF

Replace `assets/Radhi_Devi_A_Resume.pdf` with your final designed PDF resume using the exact filename `Radhi_Devi_A_Resume.pdf` (or update the `href` on the Resume download links in `index.html`).
