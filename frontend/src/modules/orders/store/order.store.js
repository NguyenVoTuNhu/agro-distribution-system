const initialState = {
  list: [],
  current: null,
};

export function orderReducer(state = initialState, action) {
  switch (action.type) {
    case 'ORDER_SET_LIST':
      return { ...state, list: action.payload };
    case 'ORDER_SET_CURRENT':
      return { ...state, current: action.payload };
    default:
      return state;
  }
}
