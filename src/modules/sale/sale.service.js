const saleRepository = require('./sale.repository');
const authRepo = require('../auth/auth.repository');
const bcrypt = require('bcryptjs');
const { pool } = require('../../config/database');
const mailService = require('../mail/mail.service');

class SaleService {

    async getDashboardData() {

        const [
            revenue,
            orders,
            pending,
            customers,
            recentOrders,
            topProducts,
            lowStock,
            debt
        ] = await Promise.all([

            saleRepository.getTotalRevenue(),
            saleRepository.getTotalOrders(),
            saleRepository.getPendingOrders(),
            saleRepository.getTotalCustomers(),
            saleRepository.getRecentOrders(),
            saleRepository.getTopSellingProducts(),
            saleRepository.getLowStockProducts(),
            saleRepository.getTotalDebt()
        ]);

        return {
            stats: {
                revenue: revenue?.totalRevenue || 0,
                totalOrders: orders?.totalOrders || 0,
                pendingOrders: pending?.pendingOrders || 0,
                totalCustomers: customers?.totalCustomers || 0,
                totalDebt: debt?.totalDebt || 0
            },
            recentOrders: recentOrders || [],
            topProducts: topProducts || [],
            lowStock: lowStock || []
        };
    }

    async getAllCustomers() {
        return await saleRepository.getAllCustomers();
    }
    
// =========================
// CREATE CUSTOMER (WITH PROFILE)
// =========================
    async createCustomer(data) {

        const conn = await pool.getConnection();

        try {
            await conn.beginTransaction();

            const {
                email,
                company_name,
                address,
                credit_limit,
                full_name,
                phone_number,
                gender,
                date_of_birth,
                tax_code
            } = data;

            if (!email || !company_name) {
                throw new Error("Missing required fields");
            }

            // CHECK EMAIL
            const exist = await authRepo.findByEmail(email);
            if (exist) {
                throw new Error("Email already exists");
            }

            // GENERATE PASSWORD
            const rawPassword = this.generatePassword();
            const hashedPassword = await bcrypt.hash(rawPassword, 10);

            // 1. CREATE USER
            const userId = await saleRepository.createUser(conn, {
                email,
                password: hashedPassword,
                role_id: 2
            });

            // 2. CREATE CUSTOMER
            const customerId = await saleRepository.createCustomer(conn, {
                user_id: userId,
                company_name,
                address: address || null,
                credit_limit: credit_limit || 10000000,
                tax_code: tax_code || null
            });

            // 3. CREATE PROFILE (NEW PART)
            await saleRepository.createProfile(conn, {
                user_id: userId,
                full_name: full_name || company_name,
                phone_number: phone_number || null,
                gender: gender || 'hidden',
                avatar_url: 'default-avatar.png',
                address: address || null,
                date_of_birth: date_of_birth || null
            });

            await conn.commit();

            // SEND MAIL
            try {
                await mailService.sendAccountEmail(email, rawPassword);
            } catch (err) {
                console.error("Mail error:", err.message);
            }

            return { userId, customerId };

        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }

    // helper
    generatePassword() {
        return Math.random().toString(36).slice(-8);
    }
}

module.exports = new SaleService();