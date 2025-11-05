export interface DeleteUserRequest {
  purge?: '1';
  atoken?: string;
}

export interface DeleteUserResponse {
  ecode?: string;
  scode?: string;
}
