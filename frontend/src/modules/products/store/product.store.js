const initialState = {
  list: [],
  current: null,
};

export function productReducer(state = initialState, action) {
  switch (action.type) {
    case 'PRODUCT_SET_LIST':
      return { ...state, list: action.payload };
    case 'PRODUCT_SET_CURRENT':
      return { ...state, current: action.payload };
    default:
      return state;
  }
}
