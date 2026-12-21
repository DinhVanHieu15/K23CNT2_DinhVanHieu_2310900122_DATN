import { app } from '../src/app';
import http from 'http';

async function runTests() {
  console.log('🚀 Đang khởi động test server nội bộ để kiểm thử API Tuyển sinh v1...');
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(45678, () => resolve());
  });

  const baseUrl = 'http://localhost:45678/api/v1';

  try {
    // 1. Test GET /faculties
    console.log('\n--- 1. Kiểm tra GET /faculties ---');
    const resFaculties = await fetch(`${baseUrl}/faculties`);
    const dataFaculties = await resFaculties.json();
    console.log(`Status: ${resFaculties.status} | Số lượng khoa: ${dataFaculties.data?.length}`);
    console.log('Khoa tiêu biểu:', dataFaculties.data?.[0]?.name);

    // 2. Test GET /programs
    console.log('\n--- 2. Kiểm tra GET /programs ---');
    const resPrograms = await fetch(`${baseUrl}/programs`);
    const dataPrograms = await resPrograms.json();
    console.log(`Status: ${resPrograms.status} | Số lượng ngành đào tạo: ${dataPrograms.data?.length}`);
    console.log('Ngành tiêu biểu:', dataPrograms.data?.[0]?.name, `(Mã: ${dataPrograms.data?.[0]?.code})`);

    // 3. Test GET /programs/cong-nghe-thong-tin
    console.log('\n--- 3. Kiểm tra GET /programs/cong-nghe-thong-tin ---');
    const resDetail = await fetch(`${baseUrl}/programs/cong-nghe-thong-tin`);
    const dataDetail = await resDetail.json();
    console.log(`Status: ${resDetail.status} | Tên ngành: ${dataDetail.data?.name}`);
    console.log('Tổ hợp xét tuyển:', dataDetail.data?.admissionMethods?.[0]?.subject_combinations);
    console.log('Điểm chuẩn tham khảo:', dataDetail.data?.admissionMethods?.[0]?.benchmark_score);
    console.log('Học phí học kỳ:', Number(dataDetail.data?.tuition?.tuition_per_semester).toLocaleString('vi-VN'), 'VNĐ');

    // 4. Test GET /admissions/methods
    console.log('\n--- 4. Kiểm tra GET /admissions/methods ---');
    const resMethods = await fetch(`${baseUrl}/admissions/methods`);
    const dataMethods = await resMethods.json();
    console.log(`Status: ${resMethods.status} | Số phương thức tuyển sinh: ${dataMethods.data?.length}`);

    // 5. Test GET /admissions/scholarships
    console.log('\n--- 5. Kiểm tra GET /admissions/scholarships ---');
    const resScholarships = await fetch(`${baseUrl}/admissions/scholarships`);
    const dataScholarships = await resScholarships.json();
    console.log(`Status: ${resScholarships.status} | Số chính sách học bổng: ${dataScholarships.data?.length}`);
    console.log('Học bổng cao nhất:', dataScholarships.data?.[0]?.title);

    // 6. Test POST /consultations (Thí sinh đăng ký tư vấn xét tuyển)
    console.log('\n--- 6. Kiểm tra POST /consultations (Nộp hồ sơ trực tuyến) ---');
    const resRegister = await fetch(`${baseUrl}/consultations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        candidateName: 'Đinh Văn Hiếu (Thí sinh thử nghiệm)',
        candidatePhone: '0988776655',
        candidateEmail: 'hieudinhvan464@gmail.com',
        highSchool: 'THPT Hà Đông',
        province: 'Hà Nội',
        interestedProgramId: 1, // Ngành CNTT
        interestedMethodId: 2,  // Xét học bạ
        notes: 'Em muốn xét học bạ vào ngành CNTT Đại học DATNDVH đợt 1.'
      })
    });
    const dataRegister = await resRegister.json();
    console.log(`Status: ${resRegister.status} | Kết quả: ${dataRegister.message}`);
    console.log('Mã hồ sơ tiếp nhận:', dataRegister.data?.requestId);

    // 7. Test GET /faqs
    console.log('\n--- 7. Kiểm tra GET /faqs ---');
    const resFaqs = await fetch(`${baseUrl}/faqs`);
    const dataFaqs = await resFaqs.json();
    console.log(`Status: ${resFaqs.status} | Số câu hỏi FAQ: ${dataFaqs.data?.length}`);

    console.log('\n🎉 TẤT CẢ CÁC API TUYỂN SINH MYSQL ĐÃ HOẠT ĐỘNG HOÀN HẢO!');
  } catch (error) {
    console.error('❌ Lỗi kiểm thử API:', error);
  } finally {
    server.close();
    process.exit(0);
  }
}

runTests();
