# Privacy Policy — AI Web Companion

**Last Updated:** April 2026

## 1. Introduction

AI Web Companion ("we", "our", "us") is a browser extension that uses artificial intelligence to help users understand web content. This Privacy Policy explains how we collect, use, and protect your information.

## 2. Information We Collect

### 2.1 Account Information
When you create an account, we collect:
- **Email address** — used for authentication and account recovery
- **Password** — stored as a secure cryptographic hash (bcrypt); we never store or access your plain-text password

### 2.2 Usage Data
We track the following to enforce usage limits:
- **Number of AI requests per day** — to manage plan limits
- **Type of action performed** (Summarize, Explain, Extract, Translate)
- **Token count** — the amount of AI processing used per request

### 2.3 Payment Information
Payment processing is handled entirely by **Stripe, Inc.** We do not store credit card numbers, CVVs, or any sensitive payment details. We only store:
- Stripe Customer ID
- Subscription status and plan type

## 3. Information We Do NOT Collect

> **This is critical for your trust.**

- ❌ **We do NOT store page content.** Text extracted from web pages is sent directly to the AI provider for processing and is immediately discarded after the response is generated.
- ❌ **We do NOT log or save the text you analyze.** No browsing history, page URLs, or page content is stored on our servers.
- ❌ **We do NOT track your browsing activity.** The extension only processes content when you explicitly click an action button.
- ❌ **We do NOT sell your data** to third parties.

## 4. How We Use Your Information

We use your information solely to:
1. Authenticate your account
2. Process AI requests on your behalf
3. Enforce usage limits based on your subscription plan
4. Process payments through Stripe

## 5. Third-Party Services

| Service | Purpose | Privacy Policy |
|---------|---------|----------------|
| **Google Gemini AI** | AI text processing | [Google AI Privacy](https://ai.google.dev/terms) |
| **Stripe** | Payment processing | [Stripe Privacy](https://stripe.com/privacy) |

Content sent to Google Gemini AI is subject to Google's AI terms of service. We send only the text content you explicitly choose to analyze — no metadata, cookies, or personal information is included.

## 6. Data Retention

- **Account data**: Retained until you delete your account
- **Usage records**: Retained for 90 days, then automatically deleted
- **Page content**: Never stored — processed in real-time and discarded

## 7. Data Security

We implement industry-standard security measures:
- All data transmitted via HTTPS/TLS encryption
- Passwords hashed with bcrypt (10 salt rounds)
- JWT tokens with 15-minute expiry
- Rate limiting to prevent abuse

## 8. Your Rights (GDPR)

If you are in the European Economic Area (EEA), you have the right to:
- **Access** your personal data
- **Correct** inaccurate data
- **Delete** your account and all associated data
- **Export** your data in a portable format
- **Object** to processing of your data

To exercise these rights, contact us at **privacy@aiwebcompanion.com**.

## 9. Data Deletion

You can request complete deletion of your data at any time by:
1. Emailing **privacy@aiwebcompanion.com**
2. We will delete all your data within 30 days

## 10. Children's Privacy

AI Web Companion is not intended for users under 16 years of age. We do not knowingly collect information from children.

## 11. Changes to This Policy

We may update this Privacy Policy from time to time. We will notify you of significant changes via email or through the extension interface.

## 12. Contact Us

For privacy-related questions or concerns:
- **Email**: privacy@aiwebcompanion.com
