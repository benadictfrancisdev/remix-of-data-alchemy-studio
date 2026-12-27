import { Link } from "react-router-dom";
import LegalPage, { CONTACT_EMAIL } from "@/components/LegalPage";

const Privacy = () => (
  <LegalPage
    title="Privacy Policy" path="/privacy" updated="2026-12-27"
    description="What SpaceForge collects, where your spreadsheet data stays, which services receive data, and how to delete your account."
    intro="This page explains what SpaceForge collects when you use it, what stays in your browser, which other services are involved, and how to remove your data."
  >
    <section>
      <h2>Your spreadsheet data</h2>
      <p>Files you upload are read in your browser. The rows are kept in your browser's storage on your device so your work is still there when you come back.</p>
      <p>When you are signed in and save a dataset or dashboard to your account, or create a share link, that data is stored in our database so you can reopen or share it.</p>
      <p>AI features receive statistical summaries of your data, such as totals, averages and column names, together with your question. They are not sent your full file.</p>
    </section>
    <section>
      <h2>Your account</h2>
      <p>Signing in is handled by Google Firebase Authentication. It receives your email address and password, or your Google account details if you sign in with Google, and keeps you signed in using storage in your browser.</p>
      <p>We keep a profile with your email address and display name, your plan, how many AI credits you have used, and the datasets, dashboards, share links and chat history saved to your account.</p>
    </section>
    <section>
      <h2>Payments</h2>
      <p>Pro subscriptions are paid through Razorpay. Your card or bank details are entered in Razorpay's checkout and go to Razorpay, not to us. We store the subscription and payment identifiers, the amount, the status and the dates of your billing period.</p>
    </section>
    <section>
      <h2>Analytics and cookies</h2>
      <p>We use Google Analytics to understand how the site is used. It sets cookies in your browser and sends Google information about your visit, such as the pages you view and your device.</p>
      <p>The site is also measured with Lovable's visitor analytics. It uses no cookies, stores nothing on your device, doesn't keep IP addresses and doesn't identify visitors. Lovable collects this data for us. <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer">Lovable's privacy policy</a> explains how it handles it.</p>
      <p>It records the pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and which buttons and links are clicked. Detailed data is kept for 90 days and daily summaries for a year.</p>
      <p>We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn't identify you.</p>
      <p>Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p>
      <p>Fonts are loaded from Google Fonts, so your browser contacts Google to download them.</p>
    </section>
    <section>
      <h2>What is kept in your browser</h2>
      <ul>
        <li>The datasets you have loaded, your dashboards and their settings.</li>
        <li>Your sign-in session.</li>
        <li>Preferences such as whether you have seen the welcome tour.</li>
      </ul>
      <p>Clearing your browser's site data removes these from your device.</p>
    </section>
    <section>
      <h2>Deleting your data</h2>
      <p>You can delete your account at any time from <Link to="/billing">Settings</Link>. This removes your profile, saved datasets, dashboards, share links, chat history, plan and usage records and payment history from our database, cancels any running Pro subscription, removes your sign-in, and clears the data SpaceForge kept in that browser.</p>
      <p>Razorpay and Google keep their own records of payments and analytics under their own policies; deleting your SpaceForge account does not remove those.</p>
    </section>
    <section>
      <h2>Questions and requests</h2>
      <p>To ask what we hold about you, to correct it, or for anything else about privacy, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or see the <Link to="/contact">Contact</Link> page.</p>
    </section>
  </LegalPage>
);

export default Privacy;
