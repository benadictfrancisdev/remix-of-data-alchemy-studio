import { Link } from "react-router-dom";
import LegalPage, { CONTACT_EMAIL } from "@/components/LegalPage";
import { PRO_PRICE_INR } from "@/lib/planLimits";

const Terms = () => (
  <LegalPage
    title="Terms of Service" path="/terms" updated="2026-12-27"
    description="The terms for using SpaceForge: your account, your data, plans and billing, acceptable use and liability."
    intro="By creating an account or using SpaceForge you agree to these terms. If you do not agree, please do not use the service."
  >
    <section>
      <h2>The service</h2>
      <p>SpaceForge turns spreadsheets and other business data into dashboards, charts and written findings. Features can change over time, and some are limited by your plan.</p>
    </section>
    <section>
      <h2>Your account</h2>
      <p>You are responsible for keeping your sign-in details private and for what happens under your account. Tell us promptly if you think someone else has access to it.</p>
    </section>
    <section>
      <h2>Your data</h2>
      <p>The data you upload remains yours. You confirm that you have the right to use it with SpaceForge. We use it only to provide the service to you, as described in the <Link to="/privacy">Privacy Policy</Link>.</p>
    </section>
    <section>
      <h2>Plans and billing</h2>
      <p>SpaceForge has a Free plan and a Pro plan. Pro costs ₹{PRO_PRICE_INR} per month, charged in Indian rupees through Razorpay, and renews automatically each month until you cancel. Current limits for both plans are on the <Link to="/pricing">Pricing</Link> page.</p>
      <p>You can cancel Pro at any time in <Link to="/billing">Settings</Link>. Pro stays active until the end of the month you have paid for and is not charged again. Payments are not refunded; see the <Link to="/refund">Refund Policy</Link>.</p>
      <p>Taxes that apply where you live may be added by your bank or payment provider. If we change the price, the new price applies from your next renewal after we have told you.</p>
    </section>
    <section>
      <h2>Acceptable use</h2>
      <ul>
        <li>Do not upload data you are not allowed to share, or content that is illegal or harmful.</li>
        <li>Do not try to break, overload or gain unauthorised access to the service or other people's accounts.</li>
        <li>Do not resell the service or use automated means to get around plan limits.</li>
      </ul>
      <p>We may suspend an account that breaks these rules.</p>
    </section>
    <section>
      <h2>Results and AI output</h2>
      <p>Dashboards and findings are produced from the data you provide, and AI-written text can be wrong. Check important figures before relying on them. SpaceForge does not give financial, legal or tax advice.</p>
    </section>
    <section>
      <h2>Ending your use</h2>
      <p>You can stop using SpaceForge and delete your account at any time from Settings. Deleting your account removes your data and cancels Pro immediately.</p>
    </section>
    <section>
      <h2>Liability</h2>
      <p>SpaceForge is provided "as is", without warranties of any kind. To the extent the law allows, we are not liable for indirect or consequential losses, or for decisions made using the service. Nothing in these terms limits rights you have under the law that cannot be limited.</p>
    </section>
    <section>
      <h2>Changes and contact</h2>
      <p>We may update these terms; the date at the top shows the latest version. Questions go to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
    </section>
  </LegalPage>
);

export default Terms;
