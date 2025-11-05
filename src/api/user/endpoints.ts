import { awsApi } from '../awsApiClient';
import type { DeleteUserRequest, DeleteUserResponse } from './types';

/**
 * Delete user account
 * POST /qngid/deleteuser
 */
export async function deleteUser(
  params: DeleteUserRequest,
): Promise<DeleteUserResponse> {
  const response = await awsApi.post<DeleteUserResponse>(
    '/qngid/deleteuser',
    params as unknown as Record<string, unknown>,
    true, // Use user API
  );

  return response;
}
