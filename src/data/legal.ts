export interface LegalSection {
  heading: string;
  html: string;
}

export interface LegalPageData {
  seo: {
    title: string;
    description: string;
  };
  heroLabel: string;
  heroTitleHtml: string;
  heroSubtitle: string;
  intro: string;
  sections: LegalSection[];
}

export const PRIVACY_POLICY: LegalPageData = {
  "seo": {
    "title": "Privacy Policy — Glore Aesthetic",
    "description": "Learn how Glore Aesthetic collects, uses, and protects personal information."
  },
  "heroLabel": "Your Privacy Matters",
  "heroTitleHtml": "Privacy <em style=\"font-style:italic;color:var(--color-accent)\">Policy</em>",
  "heroSubtitle": "How Glore Aesthetic handles the information you share with us.",
  "intro": "Glore Aesthetic respects your privacy. This Privacy Policy explains what information we may collect when you use our website, how we use it, and the choices available to you.",
  "sections": [
    {
      "heading": "Information We Collect",
      "html": "<p>We may collect information that you provide when you contact us, request an appointment, or communicate with our team. This may include your name, email address, phone number, appointment details, and any message or notes you choose to send.</p>\n            <p>We may also receive limited technical information, such as your browser type, device, and general website usage information, to help us maintain and improve the website.</p>"
    },
    {
      "heading": "How We Use Your Information",
      "html": "<p>We use information we collect to:</p>\n            <ul>\n                <li>Respond to questions and customer service requests.</li>\n                <li>Schedule, confirm, and manage appointments.</li>\n                <li>Provide and improve our services and website.</li>\n                <li>Send service-related updates when needed.</li>\n                <li>Help protect the security and integrity of our website.</li>\n            </ul>"
    },
    {
      "heading": "Sharing of Information",
      "html": "<p>We do not sell or rent your personal information. We may share information with service providers who help us operate the website, process communications, or provide appointment-related services, and only as reasonably necessary for those purposes.</p>\n            <p>We may also disclose information when required by law, to protect our rights, or to help prevent fraud or misuse of the website.</p>"
    },
    {
      "heading": "Cookies and Website Tools",
      "html": "<p>Our website may use essential cookies or similar technologies to support site functionality, security, and session management. Third-party services used by the website may also process limited technical information according to their own privacy policies.</p>"
    },
    {
      "heading": "Data Retention and Security",
      "html": "<p>We retain information only for as long as reasonably needed for the purposes described in this policy, to provide services, or to meet legal and business requirements. We use reasonable safeguards to protect personal information, but no online transmission or storage system can be guaranteed to be completely secure.</p>"
    },
    {
      "heading": "Your Choices",
      "html": "<p>You may contact us to ask about the personal information we hold about you, request a correction, or ask us to stop using your information for optional communications. Some information may need to be retained where required for legal, security, or transaction purposes.</p>"
    },
    {
      "heading": "Contact Us",
      "html": "<p>If you have questions about this Privacy Policy or how your information is handled, please contact us at <a href=\"mailto:gloreaesthetic@gmail.com\">gloreaesthetic@gmail.com</a> or call <a href=\"tel:+14039713842\">(403) 971-3842</a>.</p>\n            <p class=\"legal-updated\">Last updated: December 4, 2026</p>"
    }
  ]
};

export const TERMS_CONDITIONS: LegalPageData = {
  "seo": {
    "title": "Terms & Conditions — Glore Aesthetic",
    "description": "Read the terms and conditions for using the Glore Aesthetic website and services."
  },
  "heroLabel": "Please Read Carefully",
  "heroTitleHtml": "Terms <em style=\"font-style:italic;color:var(--color-accent)\">&amp; Conditions</em>",
  "heroSubtitle": "The terms that apply when you use our website and services.",
  "intro": "These Terms & Conditions apply to your use of the Glore Aesthetic website and your interactions with our business. By using this website or requesting an appointment, you agree to these terms.",
  "sections": [
    {
      "heading": "Website Use",
      "html": "<p>You agree to use this website lawfully and respectfully. You must not use the website to interfere with its operation, attempt unauthorized access, submit harmful or misleading content, or violate another person’s rights.</p>\n            <p>Website content is provided for general information and may be updated or changed without notice.</p>"
    },
    {
      "heading": "Appointments and Services",
      "html": "<p>Appointment requests submitted through the website are requests and are not final until confirmed by Glore Aesthetic. Service availability, pricing, duration, and suitability may vary and will be confirmed by our team.</p>\n            <p>Please provide accurate contact information and arrive on time for confirmed appointments. If you need to change or cancel an appointment, contact us as early as possible so we can assist you.</p>"
    },
    {
      "heading": "Health and Treatment Information",
      "html": "<p>Information on this website is not medical advice and does not replace a consultation with a qualified healthcare professional. Before a treatment, please tell our team about relevant allergies, sensitivities, medical conditions, medications, pregnancy, or previous reactions.</p>\n            <p>We may recommend postponing or declining a service when it may not be appropriate or safe. Results vary from person to person and cannot be guaranteed.</p>"
    },
    {
      "heading": "Prices and Payments",
      "html": "<p>Prices and promotions displayed on the website may change without notice. The price applicable to a service will be confirmed at the time of booking or before the service is provided. Any applicable cancellation, deposit, or payment terms will be communicated by our team.</p>"
    },
    {
      "heading": "Intellectual Property",
      "html": "<p>Unless otherwise stated, the text, branding, images, design, and other content on this website belong to or are licensed to Glore Aesthetic. You may view the website for personal, non-commercial use, but you may not copy, modify, publish, or distribute its content without permission.</p>"
    },
    {
      "heading": "Disclaimer and Limitation of Liability",
      "html": "<p>We make reasonable efforts to keep the website accurate and available, but we do not promise that it will always be complete, uninterrupted, or error-free. To the extent permitted by law, Glore Aesthetic is not responsible for losses arising from your use of the website, reliance on its content, or inability to access it.</p>"
    },
    {
      "heading": "Third-Party Links",
      "html": "<p>The website may include links to third-party websites or social media platforms. These links are provided for convenience, and Glore Aesthetic is not responsible for the content, availability, or privacy practices of third-party websites.</p>"
    },
    {
      "heading": "Changes to These Terms",
      "html": "<p>We may update these Terms &amp; Conditions from time to time. Changes will be posted on this page with an updated date. Your continued use of the website after changes are posted means you accept the updated terms.</p>\n            <p>Questions about these terms can be sent to <a href=\"mailto:gloreaesthetic@gmail.com\">gloreaesthetic@gmail.com</a> or directed to <a href=\"/contact-us/\">our Contact page</a>.</p>\n            <p class=\"legal-updated\">Last updated: December 4, 2026</p>"
    }
  ]
};
