const fields = {
  id: 'ProductID',
  name: 'ProductName',
  description: 'Description',
  price: 'Price',
  quantity: 'Quantity',
  categoryId: 'CategoryID',
  statusId: 'StatusID',
  unitId: 'UnitID',
};

// 🔥 convert DB → response
function toResponse(row) {
  return {
    id: row.ProductID,
    name: row.ProductName,
    description: row.Description,
    price: row.Price,
    quantity: row.Quantity,
    category: row.CategoryName,
    status: row.StatusName
  };
}

// 🔥 convert request → DB
function toDatabase(payload) {
  return {
    ProductName: payload.name,
    Description: payload.description,
    Price: payload.price,
    Quantity: payload.quantity,
    CategoryID: payload.categoryId,
    StatusID: payload.statusId,
    UnitID: payload.unitId,
  };
}

module.exports = {
  fields,
  toResponse,
  toDatabase
};