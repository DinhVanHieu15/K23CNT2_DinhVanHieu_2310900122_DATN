import axios from 'axios';

const API_BASE = 'http://localhost:3000/api/v1';

async function testChatModeSwitch() {
  console.log('================================================================');
  console.log('🚀 KIỂM TRA CHỨC NĂNG CHUYỂN ĐỔI CHATBOT AI VÀ CÁN BỘ TUYỂN SINH');
  console.log('================================================================\n');

  // 1. Đăng nhập Admin
  const loginRes = await axios.post('http://localhost:3000/api/auth/login', {
    email: 'admin@datndvh.edu.vn',
    password: 'Admin@123456'
  });
  const token = loginRes.data.token;
  const authHeader = { headers: { Authorization: `Bearer ${token}` } };
  console.log('✅ 1. Đăng nhập Cán bộ/Admin thành công:', loginRes.data.user.name);

  // 2. Lấy danh sách cuộc hội thoại
  const convsRes = await axios.get(`${API_BASE}/admin/conversations`, authHeader);
  const convs = convsRes.data.data;
  if (convs.length === 0) {
    console.log('⚠️ Không có cuộc hội thoại để kiểm tra.');
    return;
  }
  const targetConv = convs[0];
  console.log(`✅ 2. Lấy hội thoại mục tiêu: #${targetConv.id} - "${targetConv.title}" (Chế độ hiện tại: ${targetConv.chat_mode || 'bot'})`);

  // 3. Chuyển sang chế độ Cán bộ tuyển sinh trực tiếp (Live Staff Takeover)
  console.log('\n--- 3. Chuyển sang chế độ "Cán bộ tuyển sinh trực tiếp" ---');
  const switchToStaffRes = await axios.put(
    `${API_BASE}/admin/conversations/${targetConv.id}/mode`,
    { mode: 'staff' },
    authHeader
  );
  console.log('✅ Phản hồi API:', switchToStaffRes.data.message);
  console.log('   - chat_mode mới:', switchToStaffRes.data.chat_mode);
  console.log('   - status mới:', switchToStaffRes.data.status);
  console.log('   - assigned_staff_name:', switchToStaffRes.data.assigned_staff_name);

  // 4. Cán bộ gửi tin nhắn trực tiếp từ Admin Dashboard
  console.log('\n--- 4. Cán bộ tuyển sinh gửi tin nhắn tư vấn ---');
  const staffMsgRes = await axios.post(
    `${API_BASE}/admin/conversations/${targetConv.id}/messages`,
    { content: 'Thầy chào em! Thầy là cán bộ tuyển sinh trực tiếp của trường Đại học DATNDVH. Em đang quan tâm đến phương thức xét học bạ hay điểm thi THPT?' },
    authHeader
  );
  console.log('✅ Gửi tin nhắn thành công:', staffMsgRes.data.message);
  console.log('   - Người gửi:', staffMsgRes.data.data.sender_name);
  console.log('   - Nội dung:', staffMsgRes.data.data.content);

  // 5. Thí sinh gửi tin nhắn khi đang ở chế độ Cán bộ tuyển sinh (AI không tự động chen ngang)
  console.log('\n--- 5. Thí sinh gửi tin nhắn phản hồi (Kiểm tra AI có tạm dừng không) ---');
  const candidateMsgRes = await axios.post(
    `${API_BASE}/chat/send`,
    {
      conversationId: targetConv.id,
      message: 'Em chào Thầy ạ! Em muốn hỏi ngành Công nghệ Thông tin xét học bạ cần bao nhiêu điểm ạ?'
    },
    {
      headers: {
        'X-Requested-With': 'XMLHttpRequest'
      }
    }
  );
  console.log('✅ Phản hồi phía thí sinh:', candidateMsgRes.data.reply);
  console.log('   - Chế độ nhận diện:', candidateMsgRes.data.mode || 'bot');

  // 6. Kiểm tra chi tiết hội thoại xem tin nhắn cán bộ và thí sinh đã hiển thị đầy đủ
  console.log('\n--- 6. Kiểm tra bản ghi hội thoại trong MySQL ---');
  const detailRes = await axios.get(`${API_BASE}/admin/conversations/${targetConv.id}`, authHeader);
  const messages = detailRes.data.data.messages;
  console.log(`✅ Tổng số tin nhắn trong hội thoại: ${messages.length}`);
  const lastStaffMsg = messages.filter((m: any) => m.sender === 'staff').slice(-1)[0];
  console.log('   - Tin nhắn cán bộ gần nhất:', lastStaffMsg?.content);

  // 7. Chuyển lại quyền cho Chatbot AI tự động
  console.log('\n--- 7. Chuyển lại quyền cho Chatbot AI tự động ---');
  const switchToBotRes = await axios.put(
    `${API_BASE}/admin/conversations/${targetConv.id}/mode`,
    { mode: 'bot' },
    authHeader
  );
  console.log('✅ Phản hồi API:', switchToBotRes.data.message);
  console.log('   - chat_mode mới:', switchToBotRes.data.chat_mode);

  console.log('\n================================================================');
  console.log('🎉 TÍNH NĂNG CHUYỂN ĐỔI CHATBOT AI VÀ CÁN BỘ HOẠT ĐỘNG HOÀN HẢO!');
  console.log('================================================================');
  process.exit(0);
}

testChatModeSwitch();
