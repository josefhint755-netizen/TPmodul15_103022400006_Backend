
import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SuggestPriorityDto } from './dto/suggest-priority.dto';
import { parseAiPriority } from './ai.utils';

@Injectable()
export class AiService {
  constructor(
    private readonly configService: ConfigService,
  ) {}

  async suggestPriority(dto: SuggestPriorityDto) {
    const apiKey = this.configService.get<string>('AI_API_KEY');
    const apiUrl = this.configService.get<string>('AI_API_URL');
    const model = this.configService.get<string>('AI_MODEL');

    if (!apiKey || !apiUrl || !model) {
      throw new InternalServerErrorException(
        'Konfigurasi AI belum lengkap. Periksa file .env',
      );
    }

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: model,
          messages: [
            {
              role: 'system',
              content: `
                Kamu adalah asisten pengelola tugas.
                Tentukan prioritas tugas berdasarkan tingkat urgensi.
                
                Gunakan hanya tiga kategori:
                - low
                - medium
                - high

                Balas hanya menggunakan format JSON:
                {
                  "priority": "high",
                  "reason": "Alasan penentuan prioritas"
                }

                Properti priority wajib berisi low, medium, atau high.
                Properti reason wajib berisi alasan singkat.
              `,
            },
            {
              role: 'user',
              content: `
                Judul tugas: ${dto.title}
                Deskripsi tugas: ${dto.description || 'Tidak ada deskripsi'}
              `,
            },
          ],
          response_format: {
            type: 'json_object',
          },
          temperature: 0.2,
        }),
      });

      if (!response.ok) {
        const errorMessage = await response.text();

        console.error('Groq API Error:', errorMessage);

        throw new Error('Groq API gagal memberikan respons');
      }

      const data = await response.json();

      const result = parseAiPriority(data);

      return {
        message: 'Rekomendasi prioritas berhasil dibuat',
        data: result,
      };
    } catch (error) {
      console.error('AI Service Error:', error);

      throw new InternalServerErrorException(
        'Gagal memproses rekomendasi prioritas AI',
      );
    }
  }
}
