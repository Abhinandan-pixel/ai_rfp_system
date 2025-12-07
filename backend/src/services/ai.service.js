import OpenAI from "openai";
import { buildRfpChatPrompt } from "./prompts/rfpChatPrompt.js";
import { buildEmailParsingPrompt } from "./prompts/emailParsingPrompt.js";
import { buildProposalPrompt } from "./prompts/proposalPrompt.js";
import { buildVendorEmailPrompt } from "./prompts/vendorEmailGenerationPrompt.js";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_URL,
});

export const generateStructuredRFP = async (messages, currentRfp) => {
  const prompt = buildRfpChatPrompt(messages, currentRfp);

  const response = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.2,
  });

  return JSON.parse(response.choices[0].message.content);
};

export const parseVendorProposal = async (body) => {
  const prompt = buildEmailParsingPrompt(body);

  const response = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.2,
  });

  return JSON.parse(response.choices[0].message.content);
};

export const generateProposalComparison = async (rfp, proposals) => {
  const prompt = buildProposalPrompt(rfp, proposals);

  const response = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL,
    messages: [{ role: "user", content: prompt }],
    temperature: 0,
  });

  return JSON.parse(response.choices[0].message.content);
};

export const generateVendorEmail = async (rfp, vendor) => {
  const prompt = buildVendorEmailPrompt(rfp, vendor);

  const aiResponse = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.2,
  });

  return JSON.parse(aiResponse.choices[0].message.content);
};
