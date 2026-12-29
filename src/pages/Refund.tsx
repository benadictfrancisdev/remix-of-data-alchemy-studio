import { Link } from "react-router-dom";
import LegalPage, { CONTACT_EMAIL } from "@/components/LegalPage";
import { PRO_PRICE_INR } from "@/lib/planLimits";

const Refund = () => (
  <LegalPage
    title="Refund Policy" path="/refund" updated="2026-12-27"
    description="SpaceForge Pro payments are not refunded. You can cancel at any time and keep Pro until the end of the month you paid for."
    intro="Short version: payments for Pro are not refunded, and you can cancel whenever you like."
  >
    <section>
      <h2>No refunds</h2>
      <p>Pro is ₹{PRO_PRICE_INR} per month. Once a month has been charged, that payment is not refunded, in full or in part, including when you cancel partway through the month or do not use the service.</p>
    </section>
    <section>
      <h2>Cancel any time</h2>
      <p>You can cancel Pro at any time from <Link to="/billing">Settings</Link>. After you cancel:</p>
      <ul>
        <li>You are not charged again.</li>
        <li>Pro stays on until the end of the month you have already paid for.</li>
        <li>Your account then moves to the Free plan and its limits. Your data is kept.</li>
      </ul>
    </section>
    <section>
      <h2>Try before you pay</h2>
      <p>The Free plan lets you upload your own data and build dashboards without paying, so you can check that SpaceForge fits before upgrading. Plan limits are on the <Link to="/pricing">Pricing</Link> page.</p>
    </section>
    <section>
      <h2>Deleting your account</h2>
      <p>Deleting your account cancels Pro immediately and ends your access. The remaining days of the paid month are not refunded.</p>
    </section>
    <section>
      <h2>Charged by mistake?</h2>
      <p>If you were charged twice for the same month or charged after cancelling, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with the email address on your account and the date of the charge, and we will look into it. This policy does not affect rights you have under the law where you live.</p>
    </section>
  </LegalPage>
);

export default Refund;
