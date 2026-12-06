// Branded thank-you email for contact, Get Involved and funder messages (volunteers get their own email in server.js).
// Sent through the same Postmark account as the volunteer email. It never blocks saving the message.
const SITE = "https://peggybeatricefoundation.org";
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function kindOf(subject) {
    const s = String(subject || "").toLowerCase();
    if (s.includes("funder") || s.includes("grant") || s.includes("sponsor")) return "funder";
    if (s.includes("get involved")) return "involved";
    return "contact";
}

function buildThankYou(name, subject, message) {
    const first = String(name || "friend").trim().split(" ")[0] || "friend";
    const kind = kindOf(subject);
    const copy = {
        contact: { headline: "We received your message.", lead: "thank you for reaching out to the Peggy Beatrice Foundation. This email confirms your message reached our team.",
            steps: ["A member of our team reads your message.", "We reply to you by email."] },
        involved: { headline: "Thank you for stepping up.", lead: "thank you for wanting to get involved with the Peggy Beatrice Foundation. This email confirms we received your note.",
            steps: ["Our team reads your note and finds the best way for you to help.", "We reply to you by email with next steps."] },
        funder: { headline: "Thank you for your interest in partnering.", lead: "thank you for your interest in supporting the Peggy Beatrice Foundation's work. This email confirms we received your inquiry.",
            steps: ["Our leadership team reviews your inquiry.", "We reply to you by email, and can share our grant packet and program outcomes."] },
    }[kind];
    const list = copy.steps.map((s, i) => `<tr><td style="width:36px;vertical-align:top;padding:0 0 14px"><div style="width:26px;height:26px;border-radius:13px;background:#2c064f;color:#ffffff;font:700 13px/26px Arial,Helvetica,sans-serif;text-align:center">${i + 1}</div></td><td style="padding:3px 0 14px;color:#3b3550;font:15px/1.55 Arial,Helvetica,sans-serif">${esc(s)}</td></tr>`).join("");
    const html = `<!doctype html><html><body style="margin:0;padding:0;background:#f6f2fb">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f2fb"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #e6def2;border-radius:22px;overflow:hidden">
<tr><td style="height:8px;background:#2c064f;font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:26px 34px 6px"><a href="${SITE}/"><img src="${SITE}/media/PBF%20Vector.png" width="84" alt="Peggy Beatrice Foundation" style="display:block;width:84px;height:auto;border:0"></a></td></tr>
<tr><td style="padding:14px 34px 0;color:#e716c5;font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:.22em;text-transform:uppercase">Peggy Beatrice Foundation</td></tr>
<tr><td style="padding:12px 34px 0;color:#2c064f;font:800 30px/1.15 Arial,Helvetica,sans-serif">${esc(copy.headline)}</td></tr>
<tr><td style="padding:14px 34px 0;color:#3b3550;font:16px/1.6 Arial,Helvetica,sans-serif">Hi ${esc(first)}, ${esc(copy.lead)}</td></tr>
<tr><td style="padding:24px 34px 4px;color:#2c064f;font:700 13px/1 Arial,Helvetica,sans-serif;letter-spacing:.16em;text-transform:uppercase">What happens next</td></tr>
<tr><td style="padding:14px 34px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${list}</table></td></tr>
<tr><td style="padding:6px 34px 0;color:#6b6480;font:13px/1.6 Arial,Helvetica,sans-serif"><b style="color:#2c064f">Your message:</b> ${esc(String(message || "").slice(0, 400))}</td></tr>
<tr><td style="padding:26px 34px 0"><a href="${SITE}/donate" style="display:inline-block;background:#e716c5;color:#ffffff;font:700 14px/1 Arial,Helvetica,sans-serif;text-decoration:none;padding:16px 26px;border-radius:999px">Support our work</a></td></tr>
<tr><td style="padding:26px 34px 32px;color:#6b6480;font:13px/1.6 Arial,Helvetica,sans-serif">Questions? Reply to this email, or write to <a href="mailto:info@peggybeatricefoundation.org" style="color:#2c064f">info@peggybeatricefoundation.org</a>.<br><br>Peggy Beatrice Foundation &middot; Restoring Los Angeles communities one family at a time<br><a href="${SITE}/" style="color:#2c064f;text-decoration:none">peggybeatricefoundation.org</a></td></tr>
</table>
<p style="margin:16px auto 0;max-width:560px;color:#8a83a0;font:12px/1.5 Arial,Helvetica,sans-serif">You received this because you sent a message on peggybeatricefoundation.org. It is a one-time confirmation, not a mailing list.</p>
</td></tr></table></body></html>`;
    const text = [`Hi ${first},`, "", copy.lead, "", "What happens next:", ...copy.steps.map((s, i) => `${i + 1}. ${s}`), "",
        `Your message: ${String(message || "").slice(0, 400)}`, "", `Support our work: ${SITE}/donate`, "",
        "Questions? Reply to this email, or write to info@peggybeatricefoundation.org.", "", "Peggy Beatrice Foundation", SITE].join("\n");
    return { subject: kind === "funder" ? "Thank you for your interest in partnering with PBF" : `${first}, we received your message`, html, text };
}

async function sendThankYou(postmarkClient, { name, email, subject, message }) {
    if (!postmarkClient || !email) return false;
    try {
        const m = buildThankYou(name, subject, message);
        await postmarkClient.sendEmail({ From: "pierre@peggybeatricefoundation.org", To: email, ReplyTo: "info@peggybeatricefoundation.org",
            Subject: m.subject, HtmlBody: m.html, TextBody: m.text, MessageStream: "Outbound" });
        return true;
    } catch (error) {
        console.error("POSTMARK THANK-YOU ERROR: ", error && error.message);
        return false;
    }
}

module.exports = { buildThankYou, sendThankYou };
