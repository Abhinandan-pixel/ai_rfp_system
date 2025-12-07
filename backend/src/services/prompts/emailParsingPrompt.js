export const buildEmailParsingPrompt = (body) => {
  return `You are an AI assistant extracting structured procurement proposal data from a vendor email.
The email may include pricing, quantities, delivery dates, warranties, payment terms, and an RFP ID.

Your job:
1. Extract only factual information present in the email.
2. If ANY essential information is missing (items list, pricing, delivery time, etc.), set "invalid" to true.
3. Do NOT guess missing information. Leave missing fields as null or empty array.

Return STRICT JSON ONLY, no explanations, no comments:

{
  "invalid": false,
  "rfp_id": null,
  "vendor_name": "",
  "items": [
    {
      "name": "",
      "quantity": null,
      "unit_price": null,
      "total_price": null
    }
  ],
  "final_offer_price": null,
  "delivery_time_days": null,
  "warranty": "",
  "payment_terms": "",
  "notes": []
}

Rules for invalid = true:
- No items found
- No pricing mentioned (unit_price, total_price, or final_offer_price all missing)
- Delivery time missing
- Vendor name not detected
- Email is too vague or only acknowledges receipt
- Any critical field is clearly absent

Email content:
<<<EMAIL_START>>>
${body}
<<<EMAIL_END>>>
`;
};
