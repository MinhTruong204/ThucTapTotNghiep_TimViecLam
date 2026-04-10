async function runAllTests() {
    const baseUrl = 'http://localhost:4000/api';
    console.log('--- BẮT ĐẦU TEST TOÀN BỘ API ---');

    let adminToken, customerToken, helperToken;
    let customerId, helperId;
    let jobId, invoiceId, serviceId;

    const ts = Date.now();
    const adminEmail = `admin_${ts}@example.com`;
    const customerEmail = `customer_${ts}@example.com`;
    const helperEmail = `helper_${ts}@example.com`;

    const request = async (method, path, body = null, token = null) => {
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        
        const config = { method, headers };
        if (body) config.body = JSON.stringify(body);

        const res = await fetch(`${baseUrl}${path}`, config);
        const text = await res.text();
        let data = null;
        try { data = JSON.parse(text); } catch(e) {}
        
        if (!res.ok) {
            console.error(`❌ [FAIL] ${method} ${path} -> ${res.status}:`, data?.message || text);
        } else {
            console.log(`✅ [OK] ${method} ${path}`);
        }
        return { status: res.status, data };
    };

    try {
        console.log('\n========================================');
        console.log('[1] AUTHENTICATION & USERS APIS');
        console.log('========================================');
        
        // 📌 API: POST /auth/register - Đăng ký tài khoản
        await request('POST', '/auth/register', { ho_ten: 'Customer Test', email: customerEmail, mat_khau: '123456', so_dien_thoai: '0911111111', dia_chi: 'Q1 HCM', vai_tro: 'customer' });
        await request('POST', '/auth/register', { ho_ten: 'Helper Test', email: helperEmail, mat_khau: '123456', so_dien_thoai: '0922222222', dia_chi: 'Q3 HCM', vai_tro: 'helper' });

        // 📌 API: POST /auth/login - Đăng nhập
        // Lấy admin bằng dữ liệu có sẵn trong db (từ seed)
        const adminRes = await request('POST', '/auth/login', { email: 'admin@example.com', mat_khau: '123456' });
        adminToken = adminRes.data?.token;
        
        const customerRes = await request('POST', '/auth/login', { email: customerEmail, mat_khau: '123456' });
        customerToken = customerRes.data?.token;
        customerId = customerRes.data?.user?.id;

        const helperRes = await request('POST', '/auth/login', { email: helperEmail, mat_khau: '123456' });
        helperToken = helperRes.data?.token;
        helperId = helperRes.data?.user?.id;

        // 📌 API: GET /users/profile - Xem thông tin cá nhân
        await request('GET', '/users/profile', null, customerToken);


        console.log('\n========================================');
        console.log('[2] SERVICES APIS (QUẢN LÝ DỊCH VỤ)');
        console.log('========================================');
        
        // 📌 API: POST /services - Admin tạo dịch vụ mới
        const srvCreateRes = await request('POST', '/services', { ten_dich_vu: 'Dịch vụ VIP Test', mo_ta: 'Test', gia_tham_khao: 500000 }, adminToken);
        serviceId = srvCreateRes.data?.service?.id;

        // 📌 API: PUT /services/:id - Admin sửa dịch vụ
        if (serviceId) {
            await request('PUT', `/services/${serviceId}`, { ten_dich_vu: 'Dịch vụ VIP Updated', mo_ta: 'Test edit', gia_tham_khao: 600000 }, adminToken);
        }

        // 📌 API: GET /services - Xem danh sách dịch vụ (Public)
        await request('GET', '/services');

        // 📌 API: DELETE /services/:id - Admin xóa dịch vụ
        const srvDelRes = await request('POST', '/services', { ten_dich_vu: 'Dịch vụ cần xóa', mo_ta: 'Delete', gia_tham_khao: 100000 }, adminToken);
        if (srvDelRes.data && srvDelRes.data.service) {
            await request('DELETE', `/services/${srvDelRes.data.service.id}`, null, adminToken);
        }


        console.log('\n========================================');
        console.log('[3] HELPERS PUBLIC & PROFILE APIS');
        console.log('========================================');

        // 📌 API: PUT /helpers/profile - Helper tự cập nhật hồ sơ
        await request('PUT', '/helpers/profile', { ky_nang: 'Nấu ăn, dọn dẹp tốt', trang_thai: 'san_sang' }, helperToken);

        // 📌 API: GET /helpers - Public: Tìm kiếm helper
        await request('GET', '/helpers?dich_vu=Nấu ăn&khu_vuc=HCM&chi_san_sang=true&sap_xep_diem=desc');


        console.log('\n========================================');
        console.log('[4] HELPERS ADMIN APIS (QUẢN LÝ HELPER)');
        console.log('========================================');
        
        // 📌 API: GET /helpers/admin - Admin xem danh sách helper
        const adminHelperListRes = await request('GET', '/helpers/admin?trang_thai_tai_khoan=hoat_dong', null, adminToken);
        const firstAdminHelperId = adminHelperListRes.data?.helpers?.[0]?.nguoi_giup_viec_id;

        if (firstAdminHelperId) {
            // 📌 API: GET /helpers/admin/:id - Admin xem chi tiết
            await request('GET', `/helpers/admin/${firstAdminHelperId}`, null, adminToken);

            // 📌 API: PUT /helpers/admin/:id - Admin chỉnh sửa
            await request('PUT', `/helpers/admin/${firstAdminHelperId}`, { ho_ten: 'Admin Edited Name', so_dien_thoai: '0123456789', dia_chi: 'Edited Address', ky_nang: 'Skills' }, adminToken);

            // 📌 API: GET /helpers/admin/:id/jobs - Admin xem lịch sử công việc của helper
            await request('GET', `/helpers/admin/${firstAdminHelperId}/jobs`, null, adminToken);

            // 📌 API: PATCH /helpers/admin/:id/toggle-lock - Admin khóa tài khoản
            await request('PATCH', `/helpers/admin/${firstAdminHelperId}/toggle-lock`, null, adminToken);
            
            // Mở khóa lại để test flow phía sau
            await request('PATCH', `/helpers/admin/${firstAdminHelperId}/toggle-lock`, null, adminToken);
        }

        
        console.log('\n========================================');
        console.log('[5] JOBS APIS (LUỒNG GIAO VIỆC)');
        console.log('========================================');

        // 📌 API: POST /jobs - Khách hàng tạo Booking 
        const dbHelperList = await request('GET', '/helpers');
        const availableHelperSysId = dbHelperList.data?.helpers?.find(h => h.nguoi_dung_id === helperId)?.nguoi_giup_viec_id;

        const jobRes = await request('POST', '/jobs', { dich_vu_id: serviceId, thoi_gian_bat_dau: '2025-10-10 10:00:00', dia_chi_lam_viec: 'Q1, TPHCM' }, customerToken);
        jobId = jobRes.data?.job?.id;

        // 📌 API: POST /jobs/:id/assign - Khách gán helper vào job
        if (jobId && availableHelperSysId) {
            await request('POST', `/jobs/${jobId}/assign`, { nguoi_giup_viec_id: availableHelperSysId }, customerToken);
            
            // 📌 API: PUT /jobs/:id/start - Helper bắt đầu việc
            await request('PUT', `/jobs/${jobId}/start`, null, helperToken);

            // 📌 API: POST /jobs/:id/complete - Helper hoàn thành việc (sinh hóa đơn)
            const completeRes = await request('POST', `/jobs/${jobId}/complete`, null, helperToken);
            invoiceId = completeRes.data?.data?.invoice?.id;
        }

        // 📌 API: GET /jobs/history - Xem lịch sử (Customer / Helper)
        await request('GET', '/jobs/history', null, customerToken);


        console.log('\n========================================');
        console.log('[6] INVOICES & REVIEWS APIS (THANH TOÁN & ĐÁNH GIÁ)');
        console.log('========================================');

        // 📌 API: GET /invoices - Xem hóa đơn của khách
        await request('GET', '/invoices', null, customerToken);

        // 📌 API: POST /invoices/:id/pay - Khách thanh toán hóa đơn
        if (invoiceId) {
            await request('POST', `/invoices/${invoiceId}/pay`, { phuong_thuc_thanh_toan: 'ZaloPay' }, customerToken);
        }

        // 📌 API: POST /reviews - Khách đánh giá Helper
        if (jobId) {
            await request('POST', '/reviews', { cong_viec_id: jobId, so_sao: 5, nhan_xet: 'Rất nhiệt tình và sạch sẽ!' }, customerToken);
        }

        console.log('\n🎉 SUCCESS: TẤT CẢ ENDPOINT ĐÃ ĐƯỢC CHẠY KIỂM TRA 🎉');
    } catch (e) {
        console.error('--- EXCEPTION: CÓ LỖI XẢY RA TRONG QUÁ TRÌNH THỰC THI ---');
        console.error(e);
    }
}

runAllTests();
