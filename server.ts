import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper lazy getter for Gemini API
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is missing from environment variables');
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// 1. AI Lead Scoring Endpoint
app.post('/api/ai/lead-score', async (req, res) => {
  try {
    const { customer } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        score: 80,
        category: 'Hot',
        reason: 'Khách hàng quan tâm tài chính rõ ràng.',
        suggestedActions: ['Gửi sơ đồ quy hoạch & hẹn gặp xem đất trực tiếp.']
      });
    }

    const prompt = `Bạn là chuyên gia phân tích dữ liệu CRM Bất động sản Việt Nam (An Giang / Miền Tây). Hãy phân tích thông tin khách hàng sau đây và trả về định dạng JSON duy nhất.

Thông tin khách hàng:
${JSON.stringify(customer, null, 2)}

Yêu cầu output dạng JSON:
{
  "score": number (0-100),
  "category": "Hot" | "Warm" | "Cold",
  "reason": "Giải thích ngắn gọn 1-2 câu lý do đánh giá điểm",
  "suggestedActions": ["Hành động cụ thể môi giới nên làm tiếp theo"]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Lead scoring API error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 2. AI Property Matching Endpoint
app.post('/api/ai/match-properties', async (req, res) => {
  try {
    const { customer, properties } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        matches: properties.slice(0, 3).map((p: any) => ({
          propertyId: p.id,
          matchPercentage: 85,
          reason: 'Phù hợp tài chính và khu vực quan tâm.',
          sellingPoints: ['Sổ hồng riêng', 'Vị trí đắc địa']
        }))
      });
    }

    const prompt = `Bạn là thuật toán ghép nối Bất động sản AI thông minh. So sánh nhu cầu khách hàng với danh sách nguồn hàng BĐS sau đây và trả về Top BĐS phù hợp nhất theo thứ tự điểm số giảm dần.

Khách hàng:
${JSON.stringify(customer, null, 2)}

Danh sách BĐS khả dụng:
${JSON.stringify(properties, null, 2)}

Yêu cầu output JSON:
{
  "matches": [
    {
      "propertyId": "id của BĐS",
      "matchPercentage": number (0-100),
      "reason": "Giải thích vì sao BĐS này hợp với khách",
      "sellingPoints": ["Điểm nhấn chốt sale cho khách"]
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Match properties API error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 3. AI Property Analysis Endpoint
app.post('/api/ai/analyze-property', async (req, res) => {
  try {
    const { property } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        usp: 'Vị trí đắc địa, pháp lý sổ hồng sẵn sang tên ngay.',
        targetAudience: 'Nhà đầu tư cá nhân tích lũy tài sản',
        pitchAngle: 'Lô đất có giá tốt hơn thị trường 5%, thanh khoản cao.',
        samplePost: `🔥 CHÍNH CHỦ CẦN BÁN: ${property.title}\n📍 Địa chỉ: ${property.address}\n💰 Giá bán: ${(property.price/1000000000).toFixed(2)} Tỷ\nLiên hệ hotline ngay!`
      });
    }

    const prompt = `Bạn là chuyên gia Marketing Bất động sản Việt Nam. Hãy phân tích chi tiết BĐS sau đây để cung cấp điểm bán hàng độc nhất (USP), góc kịch bản tư vấn (Pitch angle) và bài đăng chuẩn Facebook/Zalo/TikTok.

Thông tin BĐS:
${JSON.stringify(property, null, 2)}

Yêu cầu output JSON:
{
  "usp": "Điểm bán hàng độc nhất",
  "targetAudience": "Chân dung khách hàng mục tiêu",
  "pitchAngle": "Kịch bản tư vấn miệng khi dẫn khách",
  "objectionHandling": "Cách xử lý từ chối về giá hoặc vị trí",
  "samplePost": "Bài viết hoàn chỉnh đăng Facebook/Zalo bao gồm icon, giá, vị trí & CTA"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Analyze property API error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 4. AI Content Generator Endpoint (10 Hooks, 5 Video Ideas, 3 Scripts, Caption)
app.post('/api/ai/content-generate', async (req, res) => {
  try {
    const { context, character, action, result, platform, customInstructions } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        hooks: [
          '3 Sai lầm chết người khiến bạn mất trắng tiền cọc nhà đất!',
          'Cầm 2.5 tỷ trong tay nên mua đất nền hay nhà phố Mỹ Bình?',
          'Bí mật soi quy hoạch An Giang cực chuẩn không phải ai cũng biết!'
        ],
        videoIdeas: ['Video thực địa BĐS', 'Video bóc phốt sai lầm', 'Video so sánh giá'],
        scripts: [
          {
            title: 'Kịch bản 1: Cảnh báo bẫy quy hoạch',
            duration: '45 giây',
            content: '[Cảnh 1]: Quay thực địa lô đất\n[Lời thoại]: Bạn có biết 80% người mua đất lần đầu dính lỗi này?\n[Cảnh 2]: Chỉ bản đồ quy hoạch\n[Lời thoại]: Đừng quên check sổ hồng trước khi xuống cọc!'
          }
        ],
        caption: 'Hôm nay dẫn khách đi xem lô đất KDC Tây Sông Hậu cực đẹp! Liên hệ ngay để nhận báo giá.',
        hashtags: ['#BatDongSanAnGiang', '#LongXuyen', '#NhaDatAnGiang']
      });
    }

    const prompt = `Bạn là đạo diễn nội dung TikTok/Reels/Shorts & Copywriter Bất động sản số 1 tại Việt Nam. Dựa vào bộ thông số ý tưởng sau:
- Bối cảnh: ${context || 'Tại thực địa BĐS'}
- Nhân vật: ${character || 'Môi giới BĐS cá nhân kinh nghiệm'}
- Hành động: ${action || 'Dẫn khách xem nhà và đàm phán'}
- Kết quả: ${result || 'Chốt cọc thành công'}
- Nền tảng: ${platform || 'TikTok / FB Reels'}
- Yêu cầu thêm: ${customInstructions || 'None'}

Hãy tạo ra bộ tài nguyên Marketing hoàn chỉnh dạng JSON:
{
  "hooks": ["List 10 tiêu đề / câu hook giật gân thu hút trong 3s đầu"],
  "videoIdeas": ["List 5 ý tưởng quay video ngắn độc đáo"],
  "scripts": [
    {
      "title": "Tên kịch bản 1",
      "duration": "45-60s",
      "content": "Kịch bản chi tiết chia rõ [Cảnh 1], [Góc quay], [Lời thoại / B thoại], [Cảnh 2]..."
    },
    {
      "title": "Tên kịch bản 2",
      "duration": "45-60s",
      "content": "Chi tiết..."
    },
    {
      "title": "Tên kịch bản 3",
      "duration": "45-60s",
      "content": "Chi tiết..."
    }
  ],
  "caption": "Bài viết đăng kèm Facebook/Zalo có biểu tượng icon, kêu gọi hành động",
  "hashtags": ["#BatDongSan", "#LongXuyen", "#AnGiang", ...]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Content generate API error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 5. AI Reverse Funnel Sales Plan Generator
app.post('/api/ai/sales-plan', async (req, res) => {
  try {
    const { targetIncome, timeframeMonths, location } = req.body;
    const ai = getGeminiClient();

    const expectedCommissionPct = 2.5;
    const avgDealValue = 2500000000;
    const commPerDeal = (avgDealValue * expectedCommissionPct) / 100; // 62.5 triệu
    const dealsNeeded = Math.max(1, Math.ceil(targetIncome / commPerDeal));
    const targetRevenue = dealsNeeded * avgDealValue;

    if (!ai) {
      return res.json({
        targetRevenue,
        expectedCommissionPct,
        dealsNeeded,
        viewingsNeeded: dealsNeeded * 6,
        appointmentsNeeded: dealsNeeded * 10,
        leadsNeeded: dealsNeeded * 25,
        dailyCallsCount: Math.ceil((dealsNeeded * 25) / 20),
        weeklyMilestones: [
          'Tuần 1: Tiếp cận 15 lead mới, đăng 5 video TikTok/FB Reels',
          'Tuần 2: Dẫn 6 lượt xem nhà thực tế',
          'Tuần 3: Lọc 2 khách nét và đàm phán giá',
          'Tuần 4: Chốt 1 cọc thành công'
        ],
        advice: ['Tập trung phân khúc đất nền 2-3 tỷ tại Long Xuyên.']
      });
    }

    const prompt = `Lập kế hoạch bán hàng BĐS ngược (Reverse Funnel KPI) cho môi giới cá nhân:
- Mục tiêu thu nhập hoa hồng: ${targetIncome} VNĐ trong ${timeframeMonths} tháng.
- Khu vực: ${location || 'Long Xuyên, An Giang'}

Yêu cầu output JSON:
{
  "targetRevenue": number (tổng doanh số cần bán),
  "expectedCommissionPct": 2.5,
  "dealsNeeded": number (số giao dịch cần chốt),
  "viewingsNeeded": number (số lượt dẫn xem nhà),
  "appointmentsNeeded": number (số cuộc hẹn),
  "leadsNeeded": number (số lead mới cần tiếp cận),
  "dailyCallsCount": number (số cuộc gọi trung bình/ngày),
  "weeklyMilestones": ["List hành động từng tuần trong tháng"],
  "advice": ["Lời khuyên chiến lược chiến thắng cho môi giới"]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Sales plan API error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 6. Natural Language Voice/Text CRM Processor
app.post('/api/ai/natural-crm', async (req, res) => {
  try {
    const { text, existingCustomers, existingProperties } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        customerName: 'Anh Nam',
        phone: '0912345678',
        interactionType: 'Dẫn xem thực địa',
        sentiment: 'Tích cực nhưng còn phân vân giá',
        objection: 'Giá 4.2 tỷ hơi cao',
        notesSummary: text,
        suggestedTaskTitle: 'Gọi lại cho Anh Nam đàm phán giảm 50tr',
        dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
      });
    }

    const prompt = `Bạn là trợ lý AI trích xuất dữ liệu giọng nói/ghi chú tự nhiên thành dữ liệu CRM BĐS chuẩn xác.

Nội dung ghi chú người dùng nói/gõ:
"${text}"

Danh sách khách hàng hiện có (để khớp tên nếu trùng):
${JSON.stringify((existingCustomers || []).slice(0, 10).map((c: any) => ({ id: c.id, name: c.name, phone: c.phone })))}

Hãy trích xuất JSON cấu trúc sau:
{
  "customerName": "Tên khách hàng được nhắc tới",
  "phone": "SĐT nếu có",
  "matchedCustomerId": "ID khách hàng nếu trùng trong danh sách trên, hoặc null",
  "location": "Khu vực BĐS quan tâm",
  "budget": number (VNĐ nếu nhắc tới giá),
  "interactionType": "Loại tương tác (Gói điện/Dẫn xem nhà/Đàm phán...)",
  "sentiment": "Thái độ (Tích cực / Trung tính / E ngại)",
  "objection": "Trở ngại chính của khách (Ví dụ: Giá cao, chưa có sổ, xa trung tâm...)",
  "notesSummary": "Tóm tắt ngắn gọn tương tác 1 câu",
  "suggestedTaskTitle": "Tiêu đề công việc cần nhắc nhở môi giới làm tiếp",
  "nextAction": "Hành động tư vấn tiếp theo",
  "dueDate": "YYYY-MM-DD (Hạn hoàn thành task đề xuất)"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Natural CRM API error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 7. Conversational AI Assistant Agent
app.post('/api/ai/assistant-chat', async (req, res) => {
  try {
    const { message, crmData } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        reply: `Chào bạn! Tôi là RealEstateOS Agent. Hiện tại CRM của bạn đang quản lý ${crmData?.customers?.length || 0} khách hàng và ${crmData?.properties?.length || 0} BĐS. Hôm nay bạn nên ưu tiên gọi lại cho khách hàng có AI Score cao nhất.`
      });
    }

    const systemContext = `Bạn là RealEstateOS Agent — Trợ lý AI điều hành bán hàng cá nhân cho môi giới Bất động sản tại Việt Nam (An Giang / Long Xuyên / Cần Thơ / Miền Tây).
Bạn có quyền truy cập toàn bộ dữ liệu CRM thực tế sau:
- Tổng số khách hàng: ${crmData?.customers?.length || 0}
- Danh sách khách Hot: ${JSON.stringify((crmData?.customers || []).filter((c: any) => c.aiCategory === 'Hot').map((c: any) => ({ name: c.name, phone: c.phone, score: c.aiScore, budget: c.budgetMax, nextAction: c.nextBestAction })))}
- Kho BĐS: ${JSON.stringify((crmData?.properties || []).slice(0, 5).map((p: any) => ({ code: p.code, title: p.title, price: p.price, status: p.status, comm: p.commissionPct })))}
- Tổng số công việc: ${crmData?.tasks?.length || 0}

Hãy trả lời xưng hô thân thiết ("anh An", "em AI RealEstateOS"), trả lời súc tích, đi thẳng vào số liệu CRM thực tế, đưa ra giải pháp chốt sale BĐS sắc bén.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: [
        { role: 'user', parts: [{ text: systemContext + '\n\nCâu hỏi từ môi giới: ' + message }] }
      ]
    });

    return res.json({
      reply: response.text || 'Tôi đã đọc thông tin CRM của bạn.'
    });
  } catch (error: any) {
    console.error('Assistant chat API error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// Vite Middleware for Dev or Static for Production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
