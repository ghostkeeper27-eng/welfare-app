import { GoogleGenAI } from "@google/genai";
import { Transaction } from "../types";

const SYSTEM_INSTRUCTION = `
คุณคือผู้ช่วยการเงินอัจฉริยะของโรงพยาบาลกุสุมาลย์
หน้าที่ของคุณคือสรุปภาพรวมการเบิกจ่ายเงินสวัสดิการประจำเดือน
ให้วิเคราะห์ข้อมูลที่ได้รับ แล้วสรุปสั้นๆ กระชับ เป็นภาษาไทย โดยเน้น:
1. ภาพรวมการรับ-จ่าย ว่าสมดุลหรือไม่
2. มีรายการใช้จ่ายอะไรที่ผิดปกติ หรือสูงเกินไปหรือไม่
3. ข้อเสนอแนะสั้นๆ
น้ำเสียง: สุภาพ ทางการแต่เข้าใจง่าย (Professional & Helpful)
`;

export const analyzeTransactions = async (transactions: Transaction[], month: string, year: string): Promise<string> => {
  if (!process.env.API_KEY) {
    return "ไม่พบ API Key สำหรับการวิเคราะห์ข้อมูล";
  }

  if (transactions.length === 0) {
    return "ยังไม่มีข้อมูลรายการในเดือนนี้";
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Format data for the model to read easily
  const dataString = transactions.map(t => 
    `- ${t.date}: ${t.item} (${t.status}) รับ ${t.income} จ่าย ${t.expense} โดย ${t.person}`
  ).join('\n');

  const prompt = `
  ข้อมูลการเงินเดือน ${month} ปี ${year}:
  ${dataString}

  สรุปยอดรวม:
  รับทั้งหมด: ${transactions.reduce((sum, t) => sum + t.income, 0)}
  จ่ายทั้งหมด: ${transactions.reduce((sum, t) => sum + t.expense, 0)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      }
    });

    return response.text || "ไม่สามารถวิเคราะห์ข้อมูลได้ในขณะนี้";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI";
  }
};