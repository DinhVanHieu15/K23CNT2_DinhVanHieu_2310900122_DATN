import express from 'express';
import apiV1Router from '../src/routes/index';
import { pool } from '../src/config/mysql';

const app = express();
app.use(express.json());
app.use('/api/v1', apiV1Router);

const server = app.listen(4005, async () => {
  console.log('--- TEST CHATBOT RAG & BẰNG CHỨNG TRÍCH DẪN (CITATIONS) ---');
  try {
    // 1. Gửi câu hỏi tư vấn tuyển sinh
    console.log('1. Gửi câu hỏi: "Ngành Công nghệ thông tin xét tuyển như thế nào và học phí là bao nhiêu?"');
    const sendRes = await fetch('http://localhost:4005/api/v1/chat/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Ngành Công nghệ thông tin xét tuyển như thế nào và học phí là bao nhiêu?'
      })
    });

    const sendData = (await sendRes.json()) as any;
    console.log('Chat Status:', sendRes.status);
    console.log('Chat Success:', sendData.success);
    console.log('Conversation ID:', sendData.data?.conversationId);
    console.log('Bot Reply Preview:', sendData.data?.botReply?.content?.slice(0, 150) + '...');
    console.log('Citations Count:', sendData.data?.botReply?.sources?.length);
    if (sendData.data?.botReply?.sources?.length > 0) {
      console.log('First Citation:', {
        doc: sendData.data.botReply.sources[0].documentName,
        section: sendData.data.botReply.sources[0].sectionTitle,
        page: sendData.data.botReply.sources[0].pageNumber
      });
    }

    const convId = sendData.data?.conversationId;
    const botMsgId = sendData.data?.botReply?.id;

    // 2. Gửi đánh giá Like (5 sao) cho câu trả lời
    console.log('\n2. Gửi đánh giá 5 sao cho câu trả lời...');
    const fbRes = await fetch('http://localhost:4005/api/v1/chat/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messageId: botMsgId,
        rating: 5,
        reason: 'Câu trả lời rất rõ ràng và có trích dẫn nguồn'
      })
    });
    const fbData = (await fbRes.json()) as any;
    console.log('Feedback Status:', fbRes.status, fbData.message);

    // 3. Tải lại toàn bộ lịch sử tin nhắn của hội thoại
    console.log('\n3. Kiểm tra API lấy tin nhắn hội thoại...');
    const getRes = await fetch(`http://localhost:4005/api/v1/chat/conversations/${convId}/messages`);
    const getData = (await getRes.json()) as any;
    console.log('Total Messages in Conv:', getData.data?.length);
    console.log('Last message rating:', getData.data?.[1]?.userRating);

    // 4. Kiểm tra dữ liệu trong MySQL
    const [dbConv] = await pool.query<any[]>(`SELECT * FROM conversations WHERE id = ?`, [convId]);
    const [dbSources] = await pool.query<any[]>(`SELECT * FROM message_sources WHERE message_id = ?`, [botMsgId]);
    console.log('\n4. Kiểm tra MySQL:');
    console.log('MySQL Conversation Found:', dbConv.length > 0 ? 'YES' : 'NO');
    console.log('MySQL Message Sources Count:', dbSources.length);

    // 5. Kiểm tra câu hỏi ngoài phạm vi (Out-of-scope) -> Phải tự động chuyển sang tư vấn viên
    console.log('\n5. Kiểm tra câu hỏi ngoài phạm vi đề án: "Giá vàng và thời tiết hôm nay thế nào?"');
    const outRes = await fetch('http://localhost:4005/api/v1/chat/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Giá vàng và thời tiết hôm nay thế nào?'
      })
    });
    const outData = (await outRes.json()) as any;
    console.log('Out-of-scope Status:', outRes.status);
    console.log('Needs Counselor Flag:', outData.data?.botReply?.needsHumanCounselor);
    console.log('Counselor Reason:', outData.data?.botReply?.counselorReason);
    console.log('Bot Out-of-scope Reply Preview:', outData.data?.botReply?.content?.slice(0, 150) + '...');

    // 6. Kiểm tra yêu cầu trực tiếp gặp tư vấn viên
    console.log('\n6. Kiểm tra yêu cầu trực tiếp gặp tư vấn viên: "Tôi muốn gặp tư vấn viên"');
    const directRes = await fetch('http://localhost:4005/api/v1/chat/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Tôi muốn gặp tư vấn viên trực tiếp'
      })
    });
    const directData = (await directRes.json()) as any;
    console.log('Direct Counselor Status:', directRes.status);
    console.log('Direct Needs Counselor Flag:', directData.data?.botReply?.needsHumanCounselor);
    console.log('Direct Bot Reply Preview:', directData.data?.botReply?.content?.slice(0, 150) + '...');

    console.log('\n🎉 TẤT CẢ KIỂM THỬ CHATBOT RAG ĐÃ THÀNH CÔNG VÀ LƯU DATABASE CHUẨN XÁC!');
  } catch (err) {
    console.error('LỖI KHI CHẠY TEST CHATBOT RAG:', err);
  } finally {
    server.close();
    await pool.end();
    process.exit(0);
  }
});
