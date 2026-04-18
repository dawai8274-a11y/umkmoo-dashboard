import { GoogleGenAI, Type } from "@google/genai";
import { Product, AIValidationResult } from "../types";

// Initialize Gemini with the platform-provided API key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const validateProduct = async (product: Product): Promise<AIValidationResult> => {
  if (!process.env.GEMINI_API_KEY) {
    return {
      has_limitations: false,
      message: "AI validation skipped (API Key missing)."
    };
  }

  try {
    const prompt = `
      Anda adalah asisten validasi sistem POS Seblak Prasmanan. 
      Tugas Anda adalah memeriksa apakah bahan seblak berikut memiliki batasan khusus berdasarkan deskripsi dan tipe kontraknya.
      
      Bahan: ${product.name}
      Deskripsi: ${product.description || 'Tidak ada deskripsi'}
      Kategori: ${product.category}
      Tipe Kontrak: ${product.contract_type || 'standard'}
      
      Batasan khusus meliputi:
      - Bahan titipan (Consignment) - perlu handling khusus modal.
      - Akad Mudharabah (Bagi hasil) - cek kelayakan stok.
      - Food Safety (Cepat basi/harus dingin).
      - Pantangan Kombinasi (Jika ada informasi bahan yang tidak boleh dicampur).
      - Level Pedas (Jika ini adalah level pedas, pastikan stok bumbu cukup).

      Berikan output dalam format JSON dengan field:
      "has_limitations": boolean,
      "message": string (pesan singkat untuk kasir seblak),
      "details": string (penjelasan detail jika ada batasan)
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            has_limitations: { type: Type.BOOLEAN },
            message: { type: Type.STRING },
            details: { type: Type.STRING }
          },
          required: ["has_limitations", "message"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text.trim()) as AIValidationResult;
    }

    return {
      has_limitations: false,
      message: "Validasi AI selesai: Tidak ada batasan terdeteksi."
    };
  } catch (error) {
    console.error("AI Validation Error:", error);
    return {
      has_limitations: false,
      message: "Gagal memvalidasi dengan AI, melanjutkan transaksi standard."
    };
  }
};
