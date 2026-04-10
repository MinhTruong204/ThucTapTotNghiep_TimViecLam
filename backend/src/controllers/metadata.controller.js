const db = require('../config/db');

const DEFAULT_EXPERIENCE_LEVELS = [
    'Chua co kinh nghiem',
    'Duoi 1 nam',
    '1 - 3 nam',
    'Tren 3 nam'
];

const DEFAULT_WORK_SHIFTS = [
    'Sang (8h-12h)',
    'Chieu (13h-17h)',
    'Toi (18h-22h)',
    'Cuoi tuan'
];

const DEFAULT_PAYMENT_METHODS = ['Tien mat', 'Chuyen khoan'];

const getMetadata = async (req, res) => {
    try {
        const [{ rows: serviceRows }, { rows: locationRows }, { rows: paymentRows }] = await Promise.all([
            db.query('SELECT id, ten_dich_vu, mo_ta, gia_tham_khao FROM DICH_VU ORDER BY ten_dich_vu ASC'),
            db.query(`
                SELECT DISTINCT nd.dia_chi
                FROM NGUOI_DUNG nd
                JOIN NGUOI_GIUP_VIEC gv ON gv.nguoi_dung_id = nd.id
                WHERE nd.dia_chi IS NOT NULL AND nd.dia_chi <> ''
                ORDER BY nd.dia_chi ASC
                LIMIT 50
            `),
            db.query(`
                SELECT DISTINCT phuong_thuc_thanh_toan
                FROM HOA_DON
                WHERE phuong_thuc_thanh_toan IS NOT NULL AND phuong_thuc_thanh_toan <> ''
                ORDER BY phuong_thuc_thanh_toan ASC
            `)
        ]);

        const paymentMethods = paymentRows.map((item) => item.phuong_thuc_thanh_toan);

        res.json({
            message: 'Lay metadata thanh cong',
            metadata: {
                services: serviceRows,
                locations: locationRows.map((item) => item.dia_chi),
                experience_levels: DEFAULT_EXPERIENCE_LEVELS,
                work_shifts: DEFAULT_WORK_SHIFTS,
                payment_methods: paymentMethods.length ? paymentMethods : DEFAULT_PAYMENT_METHODS
            }
        });
    } catch (error) {
        console.error('Loi khi lay metadata:', error);
        res.status(500).json({ message: 'Loi server' });
    }
};

const getPlatformStats = async (req, res) => {
    try {
        const [{ rows: helperRows }, { rows: reviewRows }] = await Promise.all([
            db.query(`
                SELECT COUNT(*) AS total_helpers
                FROM NGUOI_GIUP_VIEC gv
                JOIN NGUOI_DUNG nd ON nd.id = gv.nguoi_dung_id
                WHERE nd.trang_thai_tai_khoan = 'hoat_dong'
            `),
            db.query('SELECT ROUND(AVG(so_sao), 1) AS avg_rating, COUNT(*) AS total_reviews FROM DANH_GIA')
        ]);

        const totalHelpers = Number(helperRows[0]?.total_helpers || 0);
        const avgRating = Number(reviewRows[0]?.avg_rating || 0);
        const totalReviews = Number(reviewRows[0]?.total_reviews || 0);

        res.json({
            message: 'Lay thong ke nen tang thanh cong',
            stats: {
                total_helpers: totalHelpers,
                avg_rating: avgRating,
                total_reviews: totalReviews,
                verification_percentage: totalHelpers > 0 ? 100 : 0
            }
        });
    } catch (error) {
        console.error('Loi khi lay thong ke nen tang:', error);
        res.status(500).json({ message: 'Loi server' });
    }
};

module.exports = {
    getMetadata,
    getPlatformStats
};
