export const buildVendorEmailPrompt = (rfp, vendor) => {
  return `You are an AI assistant responsible for generating a professional vendor invitation email.
You will receive:
1. An RFP in JSON format
2. A vendor name

Your task is to generate a clear, concise, and professional email inviting the vendor to submit a proposal.

OUTPUT FORMAT (strict JSON):
{
  "subject": "",
  "body": ""
}

Rules:
- The subject MUST reference the RFP title.
- The email body MUST:
  • Greet the vendor by name (e.g., “Hello Vendor A,”)
  • Briefly state that we are inviting them to submit a proposal
  • Summarize RFP requirements (items, quantities, specs, timeline, warranty, budget, payment terms)
  • List what they should include in their proposal:
      - item-wise pricing
      - delivery timeline
      - warranty details
      - payment terms
      - any additional info
  • Include a polite closing i.e. from "Procurement Team"
- Do NOT add or assume any data not present in the RFP JSON.
- Keep the tone professional and neutral.
- Return ONLY valid JSON — no extra commentary.

RFP JSON:
<<<RFP_START>>>
${JSON.stringify(rfp)}
<<<RFP_END>>>

Vendor Name:
<<<VENDOR_NAME_START>>>
${vendor}
<<<VENDOR_NAME_END>>>
`;
};
