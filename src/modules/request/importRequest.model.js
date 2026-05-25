class ImportRequest {
  constructor(data) {
    this.id = data.id;
    this.request_code = data.request_code;
    this.created_by = data.created_by;
    this.approved_by = data.approved_by;
    this.status = data.status || 'PENDING';
    this.description = data.description;
    this.items = data.items || []; // Chứa danh sách sản phẩm (details)
  }
}

module.exports = ImportRequest;