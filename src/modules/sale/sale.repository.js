const { pool } = require('../../config/database');

class SaleRepository {

    /* =====================================================
       DASHBOARD - REVENUE
    ===================================================== */

    async getTotalRevenue() {
        const [rows] = await pool.query(`
            SELECT 
                IFNULL(SUM(total_amount), 0) AS totalRevenue
            FROM orders
            WHERE status IN ('COMPLETED', 'SHIPPING')
        `);

        return rows[0];
    }

    async getTotalOrders() {
        const [rows] = await pool.query(`
            SELECT COUNT(*) AS totalOrders
            FROM orders
        `);

        return rows[0];
    }

    async getPendingOrders() {
        const [rows] = await pool.query(`
            SELECT COUNT(*) AS pendingOrders
            FROM orders
            WHERE status = 'PENDING'
        `);

        return rows[0];
    }

    async getTotalCustomers() {
        const [rows] = await pool.query(`
            SELECT COUNT(*) AS totalCustomers
            FROM customers
        `);

        return rows[0];
    }

    async getTotalDebt() {
        const [rows] = await pool.query(`
            SELECT 
                IFNULL(SUM(current_debt), 0) AS totalDebt
            FROM customers
        `);

        return rows[0];
    }

    /* =====================================================
       DASHBOARD - LIST DATA
    ===================================================== */

    async getRecentOrders(limit = 5) {
        const [rows] = await pool.query(`
            SELECT 
                o.order_id,
                o.total_amount,
                o.status,
                o.created_at,
                c.company_name
            FROM orders o
            INNER JOIN customers c
                ON o.customer_id = c.customer_id
            ORDER BY o.created_at DESC
            LIMIT ?
        `, [limit]);

        return rows;
    }

    async getTopSellingProducts(limit = 5) {
        const [rows] = await pool.query(`
            SELECT 
                p.ProductID,
                p.ProductName,
                SUM(od.quantity) AS totalSold
            FROM order_details od
            INNER JOIN products p
                ON od.product_id = p.ProductID
            GROUP BY p.ProductID, p.ProductName
            ORDER BY totalSold DESC
            LIMIT ?
        `, [limit]);

        return rows;
    }

    async getLowStockProducts(limit = 5) {
        const [rows] = await pool.query(`
            SELECT
                p.ProductID,
                p.ProductName,
                i.Quantity,
                i.MinStockLevel,
                i.AvailableQuantity
            FROM inventory i
            INNER JOIN products p
                ON i.ProductID = p.ProductID
            WHERE i.Quantity <= i.MinStockLevel
            ORDER BY i.Quantity ASC
            LIMIT ?
        `, [limit]);

        return rows;
    }

    /* =====================================================
       CUSTOMER
    ===================================================== */

async getAllCustomers() {

    const [rows] = await pool.query(`
        SELECT 
            c.customer_id,
            c.company_name,
            c.address AS company_address,
            c.credit_limit,
            c.current_debt,
            c.remaining_limit,
            c.tax_code,

            u.id AS user_id,
            u.email,
            u.is_active,
            u.created_at,

            p.full_name,
            p.phone_number,
            p.gender,
            p.date_of_birth,
            p.address AS profile_address

        FROM customers c

        INNER JOIN users u
            ON c.user_id = u.id

        LEFT JOIN profiles p
            ON p.user_id = u.id

        WHERE u.is_active = 1 OR u.is_active IS NULL OR u.role_id = 3

        ORDER BY c.customer_id DESC
    `);

    return rows;
}


// =========================
// CREATE CUSTOMER (WITH PROFILE)
// =========================

    /* ================= USERS ================= */

    async createUser(conn, data) {
        const [result] = await conn.query(`
            INSERT INTO users (email, password, role_id)
            VALUES (?, ?, ?)
        `, [
            data.email,
            data.password,
            data.role_id
        ]);

        return result.insertId;
    }

    /* ================= CUSTOMER ================= */

    async createCustomer(conn, data) {
        const [result] = await conn.query(`
            INSERT INTO customers (
                user_id,
                company_name,
                address,
                credit_limit,
                current_debt,
                tax_code
            )
            VALUES (?, ?, ?, ?, 0,?)
        `, [
            data.user_id,
            data.company_name,
            data.address,
            data.credit_limit,
            data.tax_code
        ]);

        return result.insertId;
    }
    /* ================= Profile ================= */
    async createProfile(conn, data) {
    const [result] = await conn.query(`
        INSERT INTO profiles (
            user_id,
            full_name,
            phone_number,
            gender,
            avatar_url,
            address,
            date_of_birth
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
        data.user_id,
        data.full_name,
        data.phone_number,
        data.gender,
        data.avatar_url,
        data.address,
        data.date_of_birth
    ]);

    return result.insertId;
}



}

module.exports = new SaleRepository();