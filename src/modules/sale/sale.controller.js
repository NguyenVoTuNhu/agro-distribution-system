const saleService = require('./sale.service');
const userService = require('../users/user.service');
const ordersService = require('../orders/order.service');

class SaleController {

    async dashboard(req, res) {

        try {

            const data = await saleService.getDashboardData();
            const stats = data?.stats || {};

            res.render('sale/dashboard', {

                title: 'Sale Dashboard',
                user: req.user,

                summary: {
                    totalRevenue: stats.revenue || 0,
                    totalAgents: stats.totalCustomers || 0,
                    pendingOrders: stats.pendingOrders || 0
                },

                logs: data.recentOrders || [],
                lowStock: data.lowStock || [],
                topProducts: data.topProducts || []
            });

        } catch (error) {

            console.error('SALE DASHBOARD ERROR:', error);

            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    async getCustomers(req, res) {

        try {

            const customers = await saleService.getAllCustomers();

            res.json({
                success: true,
                customers
            });

        } catch (err) {

            res.status(500).json({
                success: false,
                message: err.message
            });
        }
    }
    async createCustomer(req, res, next) {
        try {

            const result = await saleService.createCustomer(req.body);

            res.status(201).json({
                success: true,
                message: "Customer created successfully",
                data: result
            });

        } catch (err) {
            next(err);
        }
    }

    async profilePage(req, res, next) {

    try {

        const user =
            await userService.getUserById(
                req.user.id
            );

        res.render('sale/profile', {
            title: 'My Profile',
            user
        });

    } catch (err) {

        next(err);

    }

}
}


module.exports = new SaleController();