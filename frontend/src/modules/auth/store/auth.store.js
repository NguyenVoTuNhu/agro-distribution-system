const initialState = {
  user: null,
  token: null,
};

export function authReducer(state = initialState, action) {
  switch (action.type) {
    case 'AUTH_SET_USER':
      return { ...state, user: action.payload };
    case 'AUTH_SET_TOKEN':
      return { ...state, token: action.payload };
    case 'AUTH_LOGOUT':
      return initialState;
    default:
      return state;
  }
}
