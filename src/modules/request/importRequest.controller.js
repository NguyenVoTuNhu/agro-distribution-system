const ImportRequestService = require('./importRequest.service');

class ImportRequestController {
    // API Tạo yêu cầu
    async createRequest(req, res) {
        try {
            const data = {
                ...req.body,
                created_by: req.user.id // Lấy từ middleware verifyAccessToken
            };
            const requestId = await ImportRequestService.create(data);
            res.status(201).json({ success: true, requestId });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // API Giám đốc duyệt
    async approveRequest(req, res) {
        try {
            const { id } = req.params;
            const adminId = req.user.id;
            await ImportRequestService.approve(id, adminId);
            res.json({ success: true, message: 'Đã duyệt yêu cầu nhập hàng' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = new ImportRequestController();