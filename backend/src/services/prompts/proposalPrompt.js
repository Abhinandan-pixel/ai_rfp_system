export const buildProposalPrompt = (rfp, proposals) => {
  return `
    You are an expert procurement analyst.

Compare multiple vendor proposals for an RFP and generate:
1. A comparison table with scores
2. A recommended vendor
3. A short summary explaining the decision

RFP Details:
<<<RFP_START>>>
${rfp}
<<<RFP_END>>>

Vendor Proposals (structured JSON):
<<<PROPOSALS_START>>>
${JSON.stringify(proposals, null, 2)}
<<<PROPOSALS_END>>>

Scoring Rules (0-10):
- Price Score:
    - Lowest final_offer_price = highest score
    - Compare all vendors proportionally
- Delivery Score:
    - Faster delivery_time_days = higher score
    - Must not exceed RFP timeline if provided
- Warranty Score:
    - More warranty years = higher score
- Payment Terms Score:
    - Net 30 = good
    - Advance payments = lower score
- Completeness Score:
    - invalid:false = 10
    - invalid:true = 0

Your output MUST be STRICT JSON:

{
  "comparison_table": [
    {
      "vendor_name": "",
      "final_offer_price": null,
      "price_score": null,
      "delivery_time_days": null,
      "delivery_score": null,
      "warranty": "",
      "warranty_score": null,
      "payment_terms": "",
      "payment_terms_score": null,
      "completeness_score": null,
      "total_score": null
    }
  ],
  "recommendation": {
    "vendor_name": "",
    "score": null
  },
  "summary": ""
}

Rules:
- Do NOT hallucinate missing data.
- If data missing, score lower.
- total_score = weighted sum:
    - price: 40%
    - delivery: 30%
    - warranty: 15%
    - payment terms: 10%
    - completeness: 5%

Provide NOTHING except valid JSON.`;
};
