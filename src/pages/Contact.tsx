import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import LegalPage, { CONTACT_EMAIL } from "@/components/LegalPage";

const Contact = () => (
  <LegalPage
    title="Contact" path="/contact"
    description="How to reach SpaceForge for support, billing, privacy requests and partnerships."
    intro="The quickest way to reach us is by email. We read every message."
  >
    <section>
      <h2>Email us</h2>
      <p><a href={`mailto:${CONTACT_EMAIL}`} className="break-all">{CONTACT_EMAIL}</a></p>
      <Button asChild className="mt-4 no-underline"><a href={`mailto:${CONTACT_EMAIL}`} style={{ textDecoration: "none" }}><Mail className="h-4 w-4" />Write to us</a></Button>
    </section>
    <section>
      <h2>What to include</h2>
      <ul>
        <li><strong className="font-medium text-foreground">Help with the product:</strong> what you were trying to do, what happened instead, and a screenshot if you can.</li>
        <li><strong className="font-medium text-foreground">Billing:</strong> the email address on your account and the date of the charge. Please never send card details.</li>
        <li><strong className="font-medium text-foreground">Privacy requests:</strong> the email address on your account and what you would like us to do.</li>
      </ul>
    </section>
    <section>
      <h2>Do it yourself</h2>
      <ul>
        <li>Cancel Pro or delete your account in <Link to="/billing">Settings</Link>.</li>
        <li>Plans and limits are on the <Link to="/pricing">Pricing</Link> page.</li>
        <li>How-to guides are in the <Link to="/docs">Docs</Link>.</li>
      </ul>
    </section>
  </LegalPage>
);

export default Contact;
