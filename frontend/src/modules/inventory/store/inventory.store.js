const initialState = {
  list: [],
};

export function inventoryReducer(state = initialState, action) {
  switch (action.type) {
    case 'INVENTORY_SET_LIST':
      return { ...state, list: action.payload };
    default:
      return state;
  }
}
